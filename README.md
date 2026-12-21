# study-hugo — makgol's note

AI가 작성하는 기술 초안·조사 자료 공간입니다. 이곳에서 자료를 검토하고 초안을
다듬은 뒤, makgol.com에 주제와 전개를 다시 구성한 게시글을 새로 작성합니다.
주제 문서를 6개 대분류로 탐색합니다.

- 운영 사이트: https://docs.makgol.com
- 테마: [hextra](https://github.com/imfing/hextra) v0.12.3 (`themes/hextra/` 벤더링)

## 구조

```
content/
  platform/         플랫폼·인프라: Kubernetes, Istio, 배포, 격리 런타임, 홈랩
  observability/    관측성: 메트릭, 로그, APM·RUM, HyperDX
  data/             데이터·스토리지: ClickHouse, 캐시, 블록 스토리지, S3
  engineering/      설계·개발: 아키텍처, 게이트웨이, 앱 런타임, AI 도구, SRE
  study/            스터디: 주제 하나를 흐름 순서로 따라가는 학습 시리즈
  external/         타사 테크블로그: 회사별(naver, daangn) 글 요약
layouts/
  _markup/          마크다운 렌더 훅 (이미지: WebP 변환 + width/height)
  partials/         테마 오버라이드 (opengraph, twitter_cards, search,
                    page-description) + custom/ (JSON-LD, 근거 배지, 도식 로더)
  robots.txt        robots.txt 템플릿 (Sitemap 줄을 baseURL 에서 뽑는다)
  404.html          섹션 목록이 있는 404
assets/images/      본문 이미지. Hugo 이미지 파이프라인 대상이라 WebP 가 생성된다
static/flow/        도식 엔진 7종 (flow·seq·cfstl·bscore·mnode·rstep·rrev)
nginx/default.conf  정적 서빙 설정 (gzip_static, Cache-Control, error_page)
```

내부 링크는 Hugo `{{< relref >}}` 숏코드를 쓴다.
대상은 `content/` 기준 절대 원본 경로로 적는다.
예: `{{< relref "/platform/istio/_index.md" >}}`.

기존 문서는 front matter의 `url`로 공개 주소를 유지한다. 파일 위치와 URL이
다를 수 있으므로 파일 이동이나 링크 변경 전에
[변경 이력](CHANGELOG.md)과 [이전·현재 경로 대응표](docs/changes/2026-10-04-content-navigation.csv)를 확인한다.
최근 개편의 범위와 검증 결과는 [분류 개편 기록](docs/changes/2026-10-04-content-navigation.md)에 있다.

## 로컬 미리보기

```bash
hugo server            # http://localhost:1313
hugo --gc --minify     # 결과: public/  (Dockerfile 과 같은 명령)
```

Hugo 0.172.4 가 필요하다. 0.170.0 부터 extended 에디션이 일반판에 합쳐져
일반판으로도 이미지 처리(WebP)가 된다. `Dockerfile` 도 같은 버전을 고정한다.

## 검증

```bash
hugo --gc --minify --enableGitInfo --destination /tmp/study-hugo-check
python3 -m unittest discover -s tools/tests -p 'test_*.py'
python3 tools/check-content-navigation.py --site-dir /tmp/study-hugo-check \
  --mapping docs/changes/2026-10-04-content-navigation.csv --source-dir . --expected-mapping-count 219
```

검사기는 내부 링크·앵커·리소스·canonical과 양쪽 사이드바를 검사한다.
`--baseline-dir <개편 전 빌드 경로>`를 추가하면 기존 URL과 참조 리소스의
보존 여부도 대조한다(파일명 해시만 바뀐 지문 번들은 보존된 것으로 본다). PR에서는 `Content navigation checks`가 이를 실행한다.

## 배포

`Dockerfile` 이 hugo 빌드 → 텍스트 자산 사전 압축(gzip -9) → nginx 정적 서빙.
CI(`.github/workflows/docker-build-push.yml`)가 GHCR 에 이미지를 올리고
`idoyo7/montstrap-manifest` 의 `hub/study-hugo/kustomization.yaml` 태그를
갱신하면 ArgoCD 가 받는다.

`enableGitInfo` 때문에 CI checkout 은 `fetch-depth: 0` 이어야 한다 — 얕은
클론에서는 모든 문서의 수정일이 한 날짜로 붕괴한다.

## 도식 엔진

`static/flow/` 의 7종은 직접 만든 애니메이션 다이어그램 엔진이다. 문서에서
`{{< flow >}}` 같은 숏코드로 부르고, `layouts/partials/custom/head-end.html`
이 그 문서가 실제로 쓰는 엔진만 골라 싣는다. 자세한 건 `DIAGRAMS.md`.

도식을 넣을지, 몇 장으로 나눠 어떤 엔진으로 그릴지는 [DIAGRAM-GUIDE.md](DIAGRAM-GUIDE.md)를 먼저 본다.
