# 변경 이력

문서 구조와 공통 동작이 바뀐 작업을 기록합니다. 개별 글의 수정 내역은 Git 이력을 확인합니다.

## 2026-10-09 — SEO 감사 반영

2026-10-08 SEO 감사 중 이 저장소에 해당하는 항목을 반영했습니다. 수치는 빌드된 비-alias 252쪽 기준이며 변경 전은 베이스(acdd384) 빌드입니다.

- 메타 설명(`utils/page-description.html`): 섹션 설명을 `.Summary` 대신 본문에서 "이 분류에서 찾기" 목록과 "참고 자료:" 줄을 걷어낸 도입부로 만듭니다. 근거 배지 코드스팬은 지우고, 인라인 태그는 공백 없이 지워 `( `·` .` 잔재를 막으며, 160자를 넘으면 70자 이후 마지막 문장 끝에서 자릅니다. "이 분류에서 찾기"로 시작하는 설명 42 → 0, 배지 기호 포함 14 → 0, 공백 잔재 20 → 0, 말줄임표로 끝나는 설명 150 → 28, 중복 설명 0입니다. 노출 상위 노트 10편은 `description:`을 직접 적었습니다.
- 날짜: sitemap, JSON-LD, OG, itemprop microdata의 시각 표기를 모두 `+09:00`으로 맞췄습니다. `layouts/sitemap.xml`은 Hugo v0.166.0 내장 템플릿 사본에서 lastmod 한 줄과 `sitemap.disable` 페이지 제외 조건만 다르고(noindex인 `/apm/`이 sitemap에 들어가지 않습니다, 251쪽), `layouts/partials/schema.html`은 내장 microdata 템플릿 사본입니다. Hugo를 올릴 때 두 파일을 내장판과 다시 대조해야 합니다. `+00:00`은 sitemap 19건, HTML 날짜 메타 19건에서 0건이 되었습니다.
- lastmod 핀: 본문이 크게 바뀐 뒤에도 옛 날짜에 묶여 있던 49편을 실제 본문 수정일로 올렸습니다. sitemap의 `2026-08-24`는 140 → 115건입니다.
- 교차 링크: front matter `blog_posts`(title, url)가 있는 노트의 본문 첫 H1 바로 뒤에 "같은 주제를 다룬 makgol.com 게시글" 인용문을 냅니다(`layouts/partials/custom/blog-posts.html`, 문구는 `i18n/ko.yaml`의 `blogPostLead`). 7편에 게시글 8개를 연결했고, 308을 거치던 `/blog/istiod-cpu-throttling` 링크 2건은 `/blog/cpu-throttling`으로 바꿨습니다.
- 모바일: `.content`에 `word-break: keep-all`을 걸어 한글이 어절 중간에서 끊기지 않게 하고, 768px 미만에서 브레드크럼이 줄바꿈되게 했습니다. 표본 6쪽에서 가로 스크롤은 없었습니다.
- RUM: `hyperdx-rum.js`를 정적 `<script defer>` 대신 load 이후 idle 시점(최대 3초)에 삽입합니다. 번들(622KB)과 수집 항목은 그대로입니다. load 이전에 떠난 방문의 세션 리플레이는 수집되지 않으므로 배포 뒤 HyperDX에서 `service=study-hugo` 데이터가 계속 들어오는지 확인해야 합니다.
- 메타·robots: `robots.txt`의 `*` 그룹에 `Content-Signal: search=yes, ai-input=yes, ai-train=yes`를 추가했습니다(기존 AI 봇 허용과 같은 정책이며 값만 바꾸면 좁힐 수 있습니다). 구 호스트 설명은 301 상태로 고쳤고, JSON-LD Person에 `url`(makgol.com/about)과 `sameAs`를 `[params.schema]`로 넣었습니다.
- 발견성: markdown 출력이 있는 쪽에 `rel="alternate" type="text/markdown"` 링크를 추가했고, `llms.txt`의 항목 요약이 같은 메타 설명을 쓰도록 `layouts/llms.txt`를 테마 사본에서 고쳤습니다. 테마를 올릴 때 원본과 대조해야 합니다. 엔티티 잔재 33 → 0이고 항목 수는 196개로 같습니다.
- nginx: `/monitoring/victoriametrics/ours/*`를 `/monitoring/victoriametrics-operations/*`로 301합니다. front matter `aliases`는 그대로입니다.

## 2026-10-07 — 도식 "크게 보기" 닫기 버튼·캡션 간격·lane 확대

관련 PR: [#47](https://github.com/idoyo7/study-hugo/pull/47)

- 폰 폭(390x844)에서 모든 도식 235개를 "크게 보기"로 열어 쟀습니다. 우상단 닫기 버튼이 도식 글자를 덮은 도식이 왼쪽 끝에서 flow 83/145, seq 10/49였고, 오른쪽 끝까지 밀면 flow 18, seq 22, cfstl 5, mnode 2, bscore 1, rrev 1, rstep 4개가 덮였습니다. 도식이 위에서 12px 아래에서 시작했기 때문입니다.
- 좁은 화면 오버레이의 위쪽 padding을 60px(닫기 버튼 아래 끝 52px)으로 키우고 `align-content:start`를 추가했습니다. 변경 후 글자가 덮이는 도식은 왼쪽 끝·오른쪽 끝 모두 0개이고 도식은 y=60에서 시작합니다. 같은 규칙으로 도식과 caption 사이 간격이 80px을 넘던 도식이 flow 142, seq 33, cfstl 5, mnode 2, bscore 1, rrev 1, rstep 4개(최대 381px)에서 0개로 줄었고, 최대 간격은 8px입니다. cfstl만 도식과 caption 사이에 범례가 있어 64px입니다.
- lane(28개, 12편)은 `expand.css`에 규칙이, `expand.js`의 `SVG_SEL`에 `.lane-svg`가 없어 데스크톱·폰 모두 확대되지 않고 페이지 스크롤만 잠겼습니다(28개 전부 `position:fixed`가 아님). 7종과 같은 규칙에 lane을 넣어 28개 모두 전체화면으로 열립니다. `.vm-lane`이 이미 불투명 배경을 가져 따로 칠하지 않았습니다.
- 다크 테마에서 닫기 버튼이 보이지 않던 문제도 고쳤습니다. 닫기 버튼 배경이 `--flow-surface`/`--sq-surface`만 따르고 나머지 6종 변수를 몰라 `#fff`로 남았고, 글자색은 상속이라 밝아져 lane 28개와 cfstl·mnode·bscore·rrev·rstep 13개에서 대비가 1.0~1.1이었습니다. 배경 변수 체인에 6종 surface 변수를 모두 넣어 오버레이와 같은 색을 따르게 했습니다. 폰·데스크톱 모두 235개 대비가 15.66 이상이고, 확대하지 않은 상태의 박스·SVG 크기는 변경 전과 같습니다.
- 닫은 뒤 `html.vm-expand-lock`이 남는 도식은 235개 중 0개입니다. 데스크톱(1280x800) 오버레이의 기존 7종 207개는 도식 위치·크기가 변경 전과 모두 같습니다. 데스크톱에서 달라지는 것은 lane이 열리는 것과 닫기 버튼 배경색입니다.
- 겹침은 확대 화면을 연 직후(세로 스크롤 0)와 좌우 끝에서 쟀습니다. 화면보다 긴 도식을 세로로 밀면 고정된 닫기 버튼이 다시 글자 위에 올 수 있고, 이 경우는 세지 않았습니다.

## 2026-10-05 — 사이드바 접기 버튼

- 데스크톱(768px 이상) 사이드바 아래 메뉴 바, 테마 전환 버튼 오른쪽에 접기 버튼을 추가했습니다. 누르면 사이드바가 3rem 레일만 남기고 접히며, 접힌 동안 문서 트리는 `visibility:hidden`이라 키보드 포커스와 스크린리더에서 빠집니다.
- 상태는 `localStorage`의 `sb-off`에 저장하고 `<html data-sb-off>`로 표현합니다. 첫 페인트 전에 적용하는 인라인 한 줄을 `head-end.html`에 두어 접힌 채로 연 페이지가 펼쳐졌다 접히지 않게 했고, 저장소 접근이 막혀도 try/catch로 펼친 상태로 동작합니다.
- 버튼 동작은 캐시되는 `static/js/sidebar-collapse.js`로 분리했습니다. 페이지당 HTML은 약 600바이트 늘었습니다(대표 3개 페이지 실측은 커밋 설명 참고). 모바일 햄버거 메뉴와 `themes/hextra` 파일은 건드리지 않았습니다.
- 접힌 레일에는 펼치기 버튼만 남기므로 접은 채로는 테마를 바꿀 수 없습니다(의도한 설계, 펼친 뒤 전환). 접힌 상태로 연 페이지에서 `defer` 스크립트가 실행되기 전(또는 로드 실패 시)에는 버튼의 `aria-expanded`·라벨이 "접기"로 남을 수 있습니다. 접힘 규칙은 정상 사이드바(`hx:md:sticky`)에만 걸려, 사이드바가 꺼진 페이지의 placeholder 폭은 바뀌지 않습니다.
- `tools/check-content-navigation.py`의 baseline 비교가 지문 해시만 바뀐 번들(`/css/compiled/main.min.<해시>.css`)을 사라진 자산으로 보고 CI를 실패시켰습니다. `custom.css`를 바꾸면 번들 해시가 바뀌는 것이 정상 동작이라(HTML은 `max-age=0`, 해시 파일은 immutable) 같은 디렉터리·stem·확장자에 해시만 다른 파일이 있으면 통과시키고, 대응 파일이 없으면 지금처럼 실패합니다. 해시 길이(알고리즘)가 다르면 대응으로 보지 않습니다. 새 HTML의 깨진 참조는 기존대로 별도로 잡습니다. 잔여 위험으로, `<stem>.<32hex>.png` 꼴 일반 이미지는 같은 디렉터리에 해시만 다른 형제가 있으면 삭제돼도 통과하지만 이 저장소에는 그런 파일명이 없습니다.
- 문구는 `i18n/ko.yaml`의 `sidebarCollapse`·`sidebarExpand`, 스타일은 `assets/css/custom.css`에 있습니다. `prefers-reduced-motion`이면 전환 애니메이션이 없습니다.

## 2026-10-05 — 도식 사용 가이드

관련 PR: [#35](https://github.com/idoyo7/study-hugo/pull/35)

- 도식을 넣을지, 몇 장으로 나눠 어떤 엔진으로 그릴지, 그린 뒤 무엇을 확인할지를 정하는 가이드를 저장소 루트에 추가했습니다.
- 크기 기준값은 엔진 상수, 본문 폭 실측(데스크톱 638px), 기존 도식 203개의 집계에서 가져왔습니다. 기존 도식을 일괄 수정하지 않고 새로 그리거나 그 글을 고칠 때 적용합니다.
- README·DIAGRAMS.md·CLAUDE.md에 가이드로 가는 링크를 추가했습니다. DIAGRAMS.md의 필드와 상수 설명은 그대로입니다.
- 첫 적용으로 homelab 04편을 구조 중심으로 줄이고 도식을 이 가이드 기준으로 다시 그렸습니다(3장 → flow 3장, seq 2장). 과정은 가이드 11절에 적었습니다.

[도식 사용 가이드](DIAGRAM-GUIDE.md)

## 2026-10-04 — AI 초안 공간과 게시글 작성 흐름 안내

관련 PR: [#34](https://github.com/idoyo7/study-hugo/pull/34)

- 사이트 소개를 모든 문서가 AI로 작성되는 초안·조사 자료 공간이라는 목적에 맞춰 다시 썼습니다.
- 초안 작성 → 근거·조건 확인 → 초안 다듬기 → makgol.com에서 새 게시글 작성 과정을 안내합니다.
- 홈 소개·검색 설명·README·Claude 안내도 같은 취지로 맞췄습니다.

[사이트 소개 원본](content/about.md)

## 2026-10-04 — 문서 분류 개편

관련 PR: [#32](https://github.com/idoyo7/study-hugo/pull/32)

- 최상위 22개 주제를 플랫폼·인프라 / 관측성 / 데이터·스토리지 / 설계·개발의 4개로 통합했습니다.
- Istio·Karpenter·ClickHouse의 긴 문서 목록을 하위 주제로 나누고, HyperDX·VictoriaMetrics·Valkey의 관련 시리즈를 한 부모 아래로 모았습니다.
- 기존 문서와 도식, 공개 URL·별칭을 보존하고 내부 참조를 새 파일 위치로 갱신했습니다.
- 모바일·데스크톱 사이드바는 최대 5단계를 표시하며 이전·다음 문서는 같은 부모 안에서 연결합니다.
- PR에 Hugo 빌드와 내부 링크·내비게이션 회귀 검증을 추가했습니다.

[상세 변경 기록](docs/changes/2026-10-04-content-navigation.md) · [전체 경로 대응표](docs/changes/2026-10-04-content-navigation.csv)
