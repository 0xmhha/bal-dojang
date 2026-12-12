"use strict";

const DATA_URL = "data/places.json";
const LOAD_TIMEOUT_MS = 10000;
const PLACE_TEXT_FIELDS = ["region", "name", "desc", "kind"];
const EXTERNAL_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

const elements = {
  regionList: document.getElementById("region-list"),
  heading: document.getElementById("places-heading"),
  status: document.getElementById("status"),
  announcer: document.getElementById("announcer"),
  placeList: document.getElementById("place-list"),
};

const state = { indoorOnly: false };

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function isValidPlace(place) {
  return place !== null
    && typeof place === "object"
    && PLACE_TEXT_FIELDS.every((field) => isNonEmptyString(place[field]));
}

function parseData(data) {
  if (data === null || typeof data !== "object") {
    throw new Error("데이터가 객체가 아닙니다");
  }
  if (!Array.isArray(data.regions) || !Array.isArray(data.places)) {
    throw new Error("regions 또는 places 배열이 없습니다");
  }
  return {
    regions: data.regions.filter(isNonEmptyString),
    places: data.places
      .filter(isValidPlace)
      .map((place) => ({ ...place, indoor: place.indoor === true })),
  };
}

// AbortSignal.timeout needs iOS Safari 16+; older phones fall back to AbortController.
function timeoutSignal(ms) {
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    return AbortSignal.timeout(ms);
  }
  if (typeof AbortController === "function") {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  }
  return undefined;
}

async function loadData(url) {
  const response = await fetch(url, { signal: timeoutSignal(LOAD_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`${url} 응답 ${response.status}`);
  }
  return parseData(await response.json());
}

function placesIn(region, places) {
  return places.filter((place) => place.region === region);
}

function isSafeUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createRegionButton(region, count, onSelect) {
  const button = createElement("button", "region-button");
  button.type = "button";
  button.dataset.region = region;
  button.setAttribute("aria-pressed", "false");
  const badge = createElement("span", "region-count", String(count));
  badge.setAttribute("aria-hidden", "true");
  button.append(
    createElement("span", "", region),
    badge,
    createElement("span", "visually-hidden", ` ${count}곳`),
  );
  button.addEventListener("click", () => onSelect(region));
  return button;
}

function createPlaceCard(place) {
  const item = createElement("li");
  const card = createElement("article", "place-card");
  card.append(
    createElement("span", "place-kind", place.kind),
    createElement("h3", "place-name", place.name),
    createElement("p", "place-desc", place.desc),
  );
  if (isSafeUrl(place.source)) {
    const link = createElement("a", "place-source");
    link.href = place.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "자세히 보기";
    link.insertAdjacentHTML("beforeend", EXTERNAL_ICON);
    link.setAttribute("aria-label", `${place.name} 자세히 보기 (새 창)`);
    card.append(link);
  }
  const photo = createPhoto(place);
  if (photo) card.prepend(photo);
  item.append(card);
  return item;
}

function isSafeImageSrc(value) {
  return typeof value === "string"
    && (isSafeUrl(value) || isLocalImage(value));
}

function isLocalImage(value) {
  return /^images\/[a-z0-9-]+\.svg$/.test(value);
}

function createCredit(place) {
  if (!isNonEmptyString(place.credit)) return null;
  if (!isSafeUrl(place.credit_url)) {
    return createElement("figcaption", "place-credit", place.credit);
  }
  const link = createElement("a", "", place.credit);
  link.href = place.credit_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const caption = createElement("figcaption", "place-credit");
  caption.append(link);
  return caption;
}

function createPhoto(place) {
  if (!isSafeImageSrc(place.image)) return null;
  const figure = createElement("figure", "place-photo");
  const image = createElement("img");
  image.src = place.image;
  image.alt = isLocalImage(place.image)
    ? `${place.name} 분위기를 그린 그림`
    : `${place.name} 사진`;
  image.loading = "lazy";
  image.decoding = "async";
  image.width = 960;
  image.height = 640;
  image.addEventListener("error", () => figure.remove());
  figure.append(image);
  const credit = createCredit(place);
  if (credit) figure.append(credit);
  return figure;
}

function showStatus(message, action) {
  elements.status.replaceChildren(createElement("span", "", message));
  if (action) elements.status.append(action);
  elements.status.hidden = false;
}

function hideStatus() {
  elements.status.replaceChildren();
  elements.status.hidden = true;
}

function announce(message) {
  elements.announcer.textContent = message;
}

// Scroll only the region row (not the page) so the selected button is visible.
function keepInView(button) {
  const list = elements.regionList;
  const left = button.offsetLeft - list.offsetLeft;
  const right = left + button.offsetWidth;
  if (left < list.scrollLeft || right > list.scrollLeft + list.clientWidth) {
    list.scrollLeft = left - (list.clientWidth - button.offsetWidth) / 2;
  }
}

function renderRegion(region, places) {
  const inRegion = placesIn(region, places);
  const matches = state.indoorOnly ? inRegion.filter((place) => place.indoor) : inRegion;
  elements.regionList.querySelectorAll(".region-button").forEach((button) => {
    const selected = button.dataset.region === region;
    button.setAttribute("aria-pressed", String(selected));
    if (selected) keepInView(button);
  });
  elements.heading.textContent = `${region}에서 갈 만한 곳`;
  elements.placeList.replaceChildren(...matches.map(createPlaceCard));
  if (matches.length === 0) {
    const message = state.indoorOnly
      ? `${region}에는 실내 장소가 아직 없어요. '실내만'을 끄면 모든 장소를 볼 수 있어요.`
      : `${region} 장소는 아직 준비 중이에요. 곧 채워 둘게요.`;
    showStatus(message);
    announce(message);
  } else {
    hideStatus();
    const label = state.indoorOnly ? "갈 만한 실내 장소" : "갈 만한 곳";
    announce(`${region}에서 ${label} ${matches.length}곳`);
  }
}

function regionFromHash(regions) {
  let fromHash = "";
  try {
    fromHash = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    fromHash = "";
  }
  return regions.includes(fromHash) ? fromHash : regions[0];
}

function bindIndoorToggle(onChange) {
  const toggle = document.getElementById("indoor-toggle");
  toggle.addEventListener("click", () => {
    state.indoorOnly = !state.indoorOnly;
    toggle.setAttribute("aria-pressed", String(state.indoorOnly));
    onChange();
  });
}

function updateRegionCounts(places) {
  elements.regionList.querySelectorAll(".region-button").forEach((button) => {
    const inRegion = placesIn(button.dataset.region, places);
    const count = state.indoorOnly ? inRegion.filter((place) => place.indoor).length : inRegion.length;
    const [, badge, hidden] = button.children;
    badge.textContent = String(count);
    hidden.textContent = ` ${count}곳`;
  });
}

function start({ regions, places }) {
  if (regions.length === 0) {
    showStatus("등록된 지역이 없어요.");
    return;
  }
  const select = (region) => {
    const hash = `#${encodeURIComponent(region)}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", hash);
    }
    renderRegion(region, places);
  };
  elements.regionList.replaceChildren(
    ...regions.map((region) => createRegionButton(region, placesIn(region, places).length, select)),
  );
  window.addEventListener("hashchange", () => renderRegion(regionFromHash(regions), places));
  bindIndoorToggle(() => {
    updateRegionCounts(places);
    renderRegion(regionFromHash(regions), places);
  });
  renderRegion(regionFromHash(regions), places);
}

function showLoadError() {
  const message = window.location.protocol === "file:"
    ? "여행지 정보를 불러오지 못했어요. 파일을 직접 열면 데이터를 읽을 수 없으니 로컬 웹 서버로 열어 주세요."
    : "여행지 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
  const retry = createElement("button", "retry-button", "다시 시도");
  retry.type = "button";
  retry.addEventListener("click", () => window.location.reload());
  showStatus(message, retry);
  announce(message);
}

loadData(DATA_URL).then(start, showLoadError);
