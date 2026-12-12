# 발도장

어디 갈지 고민 될때, 내 여행의 기록

지역을 고르면 주말에 갈 만한 대표 여행지를 카드로 보여 주는 웹 앱입니다. 서버나 데이터베이스 없이 HTML, CSS, JavaScript만으로 동작합니다.

바로 보기: <https://0xmhha.github.io/bal-dojang/>

`main` 브랜치의 루트 폴더를 GitHub Pages로 배포합니다. `.nojekyll` 파일이 있어 Jekyll 변환 없이 파일을 그대로 올립니다.

## 기능

- 서울, 부산, 강릉, 수원, 전주, 여수, 통영, 경주, 공주, 단양, 제주 가운데 지역을 고르면 그 지역의 여행지 카드를 보여 줍니다. 지역은 도시(시·군) 단위이고, 도마다 대표 도시 하나를 넣었습니다.
- 카드에는 장소의 종류, 이름, 한 줄 설명, 참고한 공식 관광 페이지 링크가 들어갑니다.
- 장소 카드에 대표 사진을 보여 줍니다. 사진은 Wikimedia Commons에 공개 라이선스로 올라온 것을 주소로만 불러오고, 카드 아래에 작성자와 라이선스를 적습니다. 사진을 찾지 못한 곳은 `images/`의 SVG 그림을 씁니다.
- 고른 지역은 주소의 `#서울` 같은 해시에 남아 새로고침해도 유지됩니다.
- '실내만' 버튼을 누르면 비 오는 날 갈 만한 실내 장소만 보여 줍니다.
- 장소가 아직 없는 지역은 준비 중이라는 안내를 보여 줍니다.

## 실행 방법

브라우저는 보안 정책 때문에 `file://`로 연 페이지에서 `data/places.json`을 읽지 못합니다. 로컬 정적 서버로 여세요.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

그다음 브라우저에서 <http://127.0.0.1:8765/>를 엽니다.

## 폴더 구조

```text
index.html                  화면 뼈대
css/style.css               스타일 (색과 글꼴은 design-system 기준)
js/app.js                   데이터 읽기와 카드 그리기
data/places.json            지역과 장소 데이터
images/                     사진이 없는 장소에 쓰는 SVG 그림
design-system/bal-dojang/   디자인 기준 문서 (MASTER.md)
```

## 데이터 형식

`data/places.json`은 `regions`와 `places` 두 키를 가집니다.

```json
{
  "regions": ["서울", "부산", "강릉", "수원", "...", "제주"],
  "places": [
    {
      "region": "서울",
      "name": "경복궁",
      "desc": "1395년에 세운 조선에서 가장 큰 궁궐",
      "kind": "궁궐",
      "source": "https://korean.visitseoul.net/..."
    }
  ]
}
```

| 필드 | 규칙 |
|---|---|
| `region` | `regions`에 있는 한글 지역 이름을 그대로 씁니다 |
| `name` | 장소 이름을 씁니다 |
| `image` | 대표 사진 주소(https) 또는 `images/` 아래 SVG 경로 |
| `credit` | 사진 작성자와 라이선스. SVG 그림에는 없습니다 |
| `credit_url` | 사진의 Commons 파일 페이지 주소 |
| `desc` | 공백을 포함해 30자 이내의 한 줄 설명을 씁니다 |
| `kind` | 장소의 종류를 한국어 한 단어로 씁니다 |
| `source` | 참고한 공식 관광 페이지 주소를 `https://`로 씁니다 |
| `indoor` | 지붕 아래에서 주로 즐기는 장소면 `true`, 실외이거나 애매하면 `false`로 씁니다 |

영업시간이나 가격처럼 자주 바뀌는 정보는 넣지 않습니다. 장소를 더할 때는 지역마다 같은 수(현재 5곳)를 유지합니다.

## 출처

장소 정보는 아래 공식 관광 사이트를 참고해 직접 요약했습니다. 각 장소의 원문 주소는 `source` 필드에 있습니다.

- 서울: [서울 공식 관광정보 웹사이트](https://korean.visitseoul.net/)
- 부산: [비짓부산](https://visitbusan.net/)
- 강릉: [강릉시 관광포털](https://www.gn.go.kr/tour/)
- 수원: [수원시 관광](https://www.suwon.go.kr/web/visitsuwon/index.do)
- 전주: [비짓전주](https://tour.jeonju.go.kr/)
- 여수: [여수시 관광](https://www.yeosu.go.kr/tour/)
- 통영: [통영관광포털](https://www.utour.go.kr/)
- 경주: [경주문화관광](https://www.gyeongju.go.kr/tour/)
- 공주: [공주시 문화관광](https://www.gongju.go.kr/tour/)
- 단양: [단양 문화관광](https://www.danyang.go.kr/tour/)

## 라이선스

- 코드(`data/` 밖의 모든 파일): [MIT License](LICENSE)
- 데이터(`data/` 폴더): [CC BY 4.0](LICENSE-DATA). 가져다 쓸 때는 출처를 밝혀 주세요.

`source`로 연결된 외부 페이지의 내용은 각 게시자의 것이며 위 라이선스가 적용되지 않습니다.
