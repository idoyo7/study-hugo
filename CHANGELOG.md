# 변경 이력

문서 구조와 공통 동작이 바뀐 작업을 기록합니다. 개별 글의 수정 내역은 Git 이력을 확인합니다.

## 2027-01-01 — 데이터에 OLTP·OLAP 입문 글 추가

- `content/data/oltp-olap/`(공개 URL `/database/oltp-olap/`)를 더하고 데이터·스토리지 색인 맨 앞에서 잇습니다. OLTP와 OLAP의 차이, 행 저장과 컬럼 저장의 관계, OLAP 데이터베이스를 메트릭·로그 저장소로 쓸 수 있는 조건을 다룹니다.
- 근거는 2027-01-01에 확인한 ClickHouse, Prometheus, VictoriaMetrics, OpenSearch, Loki, TiDB, SQL Server 공식 문서입니다. 로그 수집 수치는 VictoriaMetrics의 2026년 10월 벤치마크이며 직접 실험한 결과는 없습니다. ClickHouse의 TimeSeries 엔진과 ClickHouse Cloud의 PromQL 연동은 확인 시점에 비공개 프리뷰였으므로 정식 출시되면 메트릭 절을 고쳐야 합니다.
- 도식은 flow 한 장입니다. Claude 초안 → Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`) 전면 재작성 → 원문 대조와 Codex 게이트 리뷰 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2027-01-01-oltp-olap/`에 있습니다.

## 2026-12-30 — 데이터에 MQ·Kafka·Pulsar 비교 글 추가

- `content/data/mq-kafka-pulsar/`(공개 URL `/messaging/mq-kafka-pulsar/`)를 더하고 데이터·스토리지 색인에서 잇습니다. 작업 큐와 이벤트 로그의 차이, SQS·RabbitMQ·Kafka·Pulsar의 구조와 쓰임, AZ 간 전송비, S3에 직접 쓰는 Kafka 호환 제품, 선택 기준을 다룹니다.
- 근거는 2026-12-30에 확인한 Kafka 4.4.0, Pulsar 5.0.2, RabbitMQ 4.4.2 문서와 AWS 문서·가격표입니다. AZ 간 전송량과 월 비용은 단가로 계산한 값이고 직접 실험한 결과는 없습니다. 벤치마크는 Confluent(2020)와 StreamNative(2022)의 구버전 측정이며, Kafka 4.x와 Pulsar 5.x를 같은 조건에서 비교한 신뢰할 만한 공개 측정은 찾지 못했습니다.
- 도식은 flow 다섯 장, seq 한 장, lane 한 장입니다. 조사 네 건과 Fable·Astra의 독립 의견 → Claude 초안 → Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`, 조사 보고서 첨부) 전면 재작성 → 원문 대조와 Codex 게이트 리뷰 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2026-12-30-mq-kafka-pulsar/`에 있습니다.

## 2026-12-30 — Kubernetes에 kro와 LeaderWorkerSet 소개 글 추가

- `content/platform/kubernetes/resources/08-kro/`(공개 URL `/k8s-features/08-kro/`)와 `09-leaderworkerset/`(`/k8s-features/09-leaderworkerset/`)를 더하고 기능·리소스 관리 색인에서 잇습니다. GPU 클러스터 05편에서도 LeaderWorkerSet 글로 연결합니다.
- 근거는 kro v0.10.0과 LeaderWorkerSet v1.1.0의 태그 원문, 2026-12-30에 확인한 EKS 사용자 가이드, 2026-12-15 발행 EKS 가격표(서울)입니다. 직접 실험한 결과는 없습니다. EKS 관리형 kro가 제공하는 버전은 문서에서 확인하지 못했습니다.
- 도식은 flow 네 장과 seq 두 장입니다. Claude 초안 → Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`, 원문 첨부) 전면 재작성 → 원문 대조와 Codex 게이트 리뷰 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2026-12-30-kro-lws/`에 있습니다.
- 같은 날 두 글의 중심을 "무엇인가"에서 "어디에 쓰나"로 옮겨 Astra(xhigh)로 다시 전면 재작성했습니다. 도입 기준, 노드·GPU 종류별 배치, 요청 분산, 멀티 클러스터 배포를 더했습니다. LeaderWorkerSet 글의 성능 수치는 AWS 블로그(2026-12-17)의 모델 분할 측정이며 LWS의 성능을 잰 값이 아닙니다. Kueue v0.21.2, Gateway API Inference Extension v1.6.2, llm-d v1.1.0 문서를 근거로 더했습니다. 도식은 flow 세 장과 lane 한 장을 더해 모두 열 장입니다.

## 2027-01-01 — SRE에 Google SRE Book 2판 분류 추가

- `content/engineering/sre/sre-book-2e/`(공개 URL `/sre/sre-book-2e/`)를 새로 만들고 SRE 색인과 1판 색인에서 잇습니다. 2026년에 나온 2판의 새 주제를 아홉 편으로 다룹니다. 1판과의 관계, 신뢰성의 가치, 플랫폼 엔지니어링, 조직 구조, 사용자 여정 SLO, 장애 대응과 MTTR, STAMP·STPA·CAST, SRE를 돕는 AI, AI 시대의 toil입니다.
- 2판 본문은 유료라 장별 요약이 아닙니다. 편집자 대담 두 편(Google SRE Prodcast 시즌 7), Google이 공개한 글과 보고서, 2판 서평(blog.outsider.ne.kr/1824)을 근거로 썼고 글마다 자료를 머리에 적었습니다. 서평은 사실 확인에만 쓰고 저자의 소감과 문장은 옮기지 않았습니다.
- 색인에 2판 23개 장과 2판 글·1판 글의 대응표를 두었습니다. 5장과 14~16장, 20장은 공개된 내용이 적어 다루지 않았고, 비슷한 주제의 1판 글이 있으면 그쪽으로 연결했습니다. 장 제목과 번호는 서평을 따랐습니다.
- 도식 23장을 새로 그렸습니다. Astra(`gpt-6.3-astra`, xhigh) 초안 → 전면 재개편 → 도식 → 자료 대조와 보정 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2027-01-01-sre-book-2e/`에 있습니다.

## 2026-12-28 — SRE에 Google SRE Book 장별 요약 추가

- `content/engineering/sre/sre-book/`(공개 URL `/sre/sre-book/`)를 새로 만들고 SRE 색인에서 잇습니다. 『Site Reliability Engineering』(O'Reilly, 2016) 34개 장을 장마다 한 편, 부록 A~F를 한 편으로 묶어 모두 35편입니다. 서문과 추천사, 참고 문헌은 뺐습니다.
- 편당 2,500~3,400자의 중급 난도입니다. 원서가 CC BY-NC-ND 4.0이라 번역하지 않고 재구성했으며, 원서 그림을 싣거나 배치를 옮기지 않았습니다.
- 도식은 flow 49장, seq 24장, lane 23장으로 모두 96장입니다. 본문이 다루는 개념과 수치로 새로 그렸습니다. headless 브라우저로 렌더링해 글자 겹침과 잘림을 검사했습니다.
- 원문 전문으로 Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`) 초안 → 초안과 원문을 함께 넘긴 Astra xhigh 전면 재개편(한 편씩) → 도식 생성 → 원문 대조와 보정 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2026-12-28-sre-book/`에 있습니다.

## 2026-12-29 — 데이터에 Aurora I/O-Optimized 전환 글 추가

- `content/data/aurora-io-optimized/`(공개 URL `/aurora/02-io-optimized/`)를 Aurora Graviton 글의 2편으로 더하고 데이터·스토리지 색인과 1편 본문에서 잇습니다. AWS의 I/O 비중 25% 기준이 스토리지 비중과 RI에 따라 달라지는 정도, RI를 30% 더 살 때와 유지할 때의 차이, 세대 교체 뒤의 I/O 비중, AWS가 측정한 쓰기 성능, 전환 전 점검 순서와 전환 제약을 다룹니다.
- 근거는 AWS Database Blog의 2026-12-28 글과 2023-08 비용 추정 글, Aurora 사용자 가이드, FAQ, 서울·버지니아 가격표(RDS 2026-12-18, Database Savings Plans 2026-12-23 발행본)입니다. 손익분기 비중과 초당 I/O 횟수는 이 단가로 계산한 값이고 직접 실험한 결과는 없습니다. AWS는 성능 개선 폭을 수치로 공개하지 않았습니다.
- 도식은 lane 세 장과 flow 한 장입니다. Claude 초안 → Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`) 전면 재작성 → 수치·URL·shortcode 대조 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2026-12-29-aurora-io-optimized/`에 있습니다.

## 2026-12-28 — 데이터에 Aurora Graviton 세대 비교 추가

- `content/data/aurora-graviton-generations/`(공개 URL `/aurora/01-graviton-generations/`)를 더하고 데이터·스토리지 색인에서 잇습니다. r6g~r9g의 온디맨드·1년 RI·Database Savings Plans 단가, 메모리 대역폭과 DB 처리량의 관계, 스토리지 대기 비중에 따른 이득, 커밋 지연을 다룹니다.
- 가격은 AWS 공개 가격표(RDS 2026-12-18, Database Savings Plans 2026-12-23 발행본)에서 계산했습니다. 이 시점에 r9g는 서울에 없고, 제공되는 네 리전에도 RI 항목이 없습니다. RI가 나오면 1년 약정 비교를 고쳐야 합니다. 과거 가격표에서 추정한 r9g RI의 시기와 가격은 접힌 블록에 추정으로 표시했습니다.
- 성능은 AWS 블로그와 Spare Cores 원자료, Franck Pachot의 공개 측정값입니다. 세대별 처리량은 RDS PostgreSQL 측정이고 Aurora 실측이 아닙니다. 직접 실험한 결과는 없습니다.
- 같은 날 r9g의 강점, 블록 크기별 메모리 대역폭, r8g RI 대비 손익분기 단가와 RI 갱신 기준을 더하고 Astra(xhigh)로 다시 전면 재작성했습니다.
- 같은 날 Aurora PostgreSQL에서 r8g와 r9g를 직접 비교한 공개 실측(Qiita, 2026-11-16)을 주 근거로 바꾸고 결론을 고쳤습니다. 건당 비용, 처리량 증가가 청구액을 줄이는 조건, 네트워크 기본·버스트 대역폭, r8g 전례로 본 서울 출시 추정을 더했습니다. 약정 옵션별 단가와 RDS m 계열의 6~9세대 추세는 접힌 블록으로 내렸습니다. Astra(xhigh)로 다시 전면 재작성했습니다.
- 도식은 lane 일곱 장과 flow 두 장입니다. Claude 초안 → Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`) 전면 재작성 → 수치·URL·shortcode 대조 순으로 만들었습니다. 실행 기록은 로컬 `_workspace/structure-2026-12-28-aurora-graviton/`에 있습니다.

## 2026-12-15 — 합의 알고리즘 스터디를 4부작으로 확장(Meerkat, Corrosion)

- `content/study/consensus/`에 3편 「Cloudflare의 합의 서비스 Meerkat」(`/study/consensus/03-meerkat/`)과 4편 「Meerkat과 Corrosion」(`/study/consensus/04-wan-failover/`)을 더하고 시리즈 색인과 스터디 색인의 제목을 고쳤습니다. 3편은 Meerkat의 요구사항(선형성, 2f+1 가용성), 클러스터와 로그, 읽기까지 로그에 넣는 선형화, 왕복 비용과 완화책, Cloudflare가 보고한 시험 결과와 남은 과제를 다룹니다. 4편은 광역망에서 Raft를 내려놓은 두 사례를 비교합니다. 합의를 유지하고 필수 리더를 없앤 Cloudflare Meerkat, 합의를 버리고 SWIM gossip과 cr-sqlite CRDT로 간 Fly.io Corrosion, Corrosion의 장애 사례와 regionalization입니다.
- 출발점은 "리전 페일오버에 Raft를 쓰면 응답 지연 때문에 다른 방식을 택한 사례"를 물은 대화입니다. 근거는 2026-12-15에 Cloudflare 블로그 「Introducing Meerkat」(2026-07-08)·「Choosing QuePaxa」(2026-11-11)와 Fly.io 블로그 「Corrosion」(2025-10-22) 전문으로 확인했습니다. 수치는 모두 각 회사의 자체 보고이고 직접 실험한 결과는 없습니다.
- 도식을 여섯 장 더했습니다. 1편 표가 갈리는 선거(seq), 2편 우선순위 채택(seq), 3편 클러스터 구조(flow)와 읽기의 선형화(seq), 4편 Consul 인증서 만료 연쇄(seq)와 리전 분할(flow)입니다. 시리즈 전체 도식은 14장입니다.
- 네 편 모두 Claude 초안(1·2편은 기존 본문) → Astra(`gpt-6.3-astra`, xhigh, `--sandbox read-only`, 원문 전문과 조사 보고서 첨부) 전면 재작성 → frontmatter·수치·URL·relref·shortcode·표 행 기계 대조와 문장 대조 순으로 만들었습니다. 1·2편의 제목이 바뀌었고 URL은 그대로입니다. 새로 들어온 수치(etcd 문서의 미국–일본 RTT 350~400ms, 과반 교차 예시)는 조사 보고서에서 확인했습니다. 실행 기록은 로컬 `_workspace/structure-2026-12-15-consensus-meerkat-wan/`에 있습니다.
- 같은 날 2편을 보강했습니다. "Raft와 어떻게 다른지 이해할 수 있는가"를 기준으로 다시 읽고, 첫머리에 두 알고리즘이 무엇을 먼저 합의하는지 한 문장으로 두었습니다. 리더의 로그 복제와 슬롯별 합의의 차이, 안전성을 지키는 장치의 차이를 본문과 비교 표 행으로 더했습니다. 도식은 기록자 3대로 따라가는 라운드 예시(seq)와 같은 리더 장애의 시간축 비교(lane) 두 장을 더했습니다. Astra(`gpt-6.3-astra`, xhigh)로 다시 재작성해 분량은 보강본의 94%이고, 제목은 「QuePaxa와 Raft의 차이 — 리더의 역할과 슬롯별 합의」로 바뀌었습니다.

## 2026-12-13 — 로깅에 OpenSearch 분류 추가

- `content/observability/logs/opensearch/`(공개 URL `/logging/opensearch/`)를 새로 만들고 로깅 색인에서 잇습니다. 1편은 hot·warm 노드의 저장 방식(EBS, 로컬 NVMe, OR·OM·OI 최적화형)과 UltraWarm·OI2 warm의 스펙을 다룹니다. 2편은 Firehose와 OpenSearch Ingestion을 비교하고 흔한 아키텍처 권고를 공식 문서로 확인합니다.
- 근거는 2026-12-13에 AWS 개발자 가이드, 발표문, 공개 가격표(OpenSearch Service 2026-12-10 발행본)로 확인했습니다. 서울 리전 가격표에 OI2가 없어 본문 표에 "없음"으로 적었습니다. 비용 예시는 모두 가상 값이고 직접 측정한 성능은 없습니다.
- 두 편이 길다는 저자 의견에 따라 기능 설명과 계산을 나눴습니다. 요금, 서울 제공 여부, 인스턴스별 커버리지, 용량 계산은 새 3편 `03-sizing-architecture`로 옮기고 하루 원본 1TiB, hot 14일, warm 100일이라는 가정 하나로 다시 계산했습니다.
- 3편에는 산정 순서와 공식, 서울 단가, OR2·OM2의 레플리카별 시뮬레이션, i8ge 크기별 비교, gp3 용량별 요금과 성능이 들어 있습니다.
- 1편 아래에 하위 문서 두 편을 두었습니다. `01-1`은 OR·OM·OI, `01-2`는 UltraWarm이 일반 EC2+EBS보다 나은 이유와 맞지 않는 경우를 다룹니다. 1편은 `_index.md`로 바뀌었고 공개 URL은 같습니다.
- 도식은 flow 일곱 장과 seq 한 장입니다. Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`) 재작성 → 수치·URL·shortcode 기계 대조 순으로 만들었습니다.

## 2026-12-02 — Meta 엔지니어링 블로그 인프라 글 61편 요약과 도식 추가

- Engineering at Meta(engineering.fb.com) 1150편 가운데 2022년 이후 인프라 글 63편을 골라 `content/external/meta/` 아래 여섯 분류(스토리지·데이터베이스, AI 클러스터·하드웨어, 네트워크·시간 동기화, 컴퓨트·용량·런타임, 신뢰성·관측성, 사내 AI 에이전트)로 정리했습니다. 본문이 영상·팟캐스트뿐인 2편(MTIA 발표, Trust But Canary)은 분류 색인에 원문 링크만 둡니다. 광고·추천 모델링과 ML 학습·서빙 플랫폼, 보안·프라이버시, 모바일·웹·영상, 개발 도구, 문화·지속가능성 글은 저자 요청으로 뺐습니다. 기존 `ai-storage-blueprint` 글은 위치와 URL을 그대로 두고 스토리지 색인에서 잇습니다.
- 원문 전문을 WordPress REST API로 받아 codex `gpt-6.1-sol`(high)로 초안을 쓰고, Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`, 영어 원문 첨부)로 전면 재작성했습니다. callout·근거 표·frontmatter는 기계 검사로 보존을 확인했습니다.
- 원문 그림 297장을 받아 Astra(high)에 이미지로 넘기고 flow·seq·lane 도식으로 다시 그렸습니다. 55편에 251장이 들어갔습니다. 막대그래프는 lane으로 옮기고, 눈금에서 읽은 근삿값은 note에 밝혔습니다. 사진·장식·선형 체인 72장은 건너뛰었고, lint를 통과하지 못한 12장은 넣지 않았습니다. 도식이 들어간 글은 page bundle로 바뀌었고 URL은 같습니다.
- 같은 방식으로 다른 타사 블로그 요약에도 도식을 채웁니다. Cloudflare는 146편의 원문 그림 780장에서 472장을 그려 넣었습니다(건너뜀 260, lint 실패로 미적용 62). 나머지 블로그는 Uber, LY, Netflix, 카카오, 우아한형제들, 당근, 토스, 쏘카, 티맵, 쿠팡, 네이버 순으로 이어 갑니다. 실행 기록은 로컬 `_workspace/structure-2026-12-02-meta-blog/`와 `_workspace/diagram-backfill/`에 있습니다.

## 2026-11-22 — 스터디에 합의 알고리즘 2부작(Raft, QuePaxa) 추가

- `content/study/consensus/`를 새 시리즈로 만들고 스터디 색인에서 잇습니다. 1편 「Raft의 리더 중심 합의」(`/study/consensus/01-raft/`)는 term과 두 RPC, 리더 선출, 로그 복제, 안전성 속성, 그리고 리더에 기대는 대가(선거 동안의 중단, 타임아웃 설정, PreVote·CheckQuorum, 부분 네트워크 장애와 Cloudflare 2020-11-02 장애)를 다룹니다. 2편 「QuePaxa와 Raft의 차이」(`/study/consensus/02-quepaxa/`)는 선택적 리더와 우선순위 채택, 라운드의 네 phase, hedging, Raft와의 차이 표, 논문과 Cloudflare가 보고한 수치, 검증의 한계를 다룹니다.
- 출발점은 GeekNews 토픽 37555가 소개한 Cloudflare 블로그 「Choosing QuePaxa, an unusual consensus algorithm」(2026-11-11)입니다. 저자 요청에 따라 "Cloudflare가 쓴다"보다 Raft와의 차이를 중심에 두었고, Cloudflare는 사례와 수치의 출처로만 썼습니다.
- 근거는 2026-11-22에 Raft 논문 확장판과 Ongaro 박사논문, QuePaxa 논문(SOSP 2023, 저자 페이지 PDF), Paxos Made Simple, FLP, etcd v3.7.4·Consul v2.1.0 문서와 소스, Howard·Abraham의 글, Cloudflare의 2020년 사후 보고, Bronson 등의 metastable failure 논문을 1차 출처로 확인했습니다. 직접 실험한 결과는 없습니다. QuePaxa 논문이 비교한 Raft가 저자들의 연구용 구현이라는 점, Cloudflare가 쓴 "준안정 장애"가 원래 정의보다 넓다는 점, QuePaxa의 장애 뒤 복구 지원 여부를 논문에서 확인하지 못했다는 점을 본문에 적었습니다.
- 도식은 seq 다섯 장(리더 선출, 로그 복제, 부분 분할의 선거 반복, 리더의 fast path, 리더 장애와 hedging)과 flow 한 장(라운드의 네 phase)입니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`, 조사 보고서와 Cloudflare 원문 첨부) 전면 재작성 → frontmatter·수치·URL·relref·shortcode·표 행 기계 대조와 산문 대조 순으로 만들었습니다. 수치와 링크는 더해지거나 빠진 것이 없었습니다. 1편에서 Astra가 뺀 부분 분할 시나리오의 연결 조건(S4는 S2와만, S5는 S3과만 연결)과 반복되는 이유 두 문장은 초안대로 되살렸습니다. 실행 기록과 조사 보고서는 로컬 `_workspace/structure-2026-11-22-consensus-raft-quepaxa/`에 있습니다.

## 2026-11-21 — 로깅에 여섯 로그 스택 수집 벤치마크 요약 추가

- promkr 뉴스레터 2026년 11월호(2026-11-21 발행)의 로그 스택 비교 항목만 골라 `content/observability/logs/11-log-ingestion-benchmark/`(공개 URL `/logging/11-log-ingestion-benchmark/`)에 정리하고 로깅 색인에서 잇습니다. 뉴스레터 11월호 전체의 호별 문서는 만들지 않았습니다.
- 뉴스레터가 가리킨 원문은 VictoriaMetrics 블로그의 「VictoriaLogs vs Loki, Elasticsearch, OpenSearch, SigNoz and ClickStack on structured log ingestion」(Cuong Le, 2026-10-29)입니다. 원문 전문과 재현 저장소 `VictoriaMetrics/logs-benchmark`의 결과 표·README를 읽어 보강했습니다. 버전, 장비, 워크로드, 전송 형식, 세 번 실행의 범위, 압축비, 줄당 디스크 쓰기, 저장소가 스스로 밝힌 공정성 한계(내구성 기준, 전송 형식, 스택 크기, OpenSearch 인덱싱)가 저장소에서 온 내용입니다.
- 구성은 저장 방식 표 → 시험 조건 표 → 측정 결과(최대 수집량 lane 도식 한 장, 표 둘) → 시스템별로 결과가 달라진 이유(쿼리 시간 표 둘) → 장점·단점 표 → 수치를 읽을 때 감안할 조건 → 이 사이트의 관련 글입니다. 측정자가 VictoriaLogs 개발사이고 직접 재현한 결과가 아니라는 점을 도입과 감안할 조건에 적었습니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`, 영어 원문과 저장소 문서 첨부, 절 순서·제목·표·수치 고정) 재작성 → frontmatter·수치·표 행·URL·relref 기계 대조와 산문 대조 순으로 만들었습니다. 수치는 더해지거나 빠진 것이 없었습니다. Loki의 비용을 "수집 단계에서 줄인 작업의 영향"으로 바꿔 쓴 한 문장은 원문대로 직접 고쳤습니다. 실행 기록과 원문 사본은 로컬 `_workspace/structure-2026-11-21-log-ingest-benchmark/`에 있습니다.

## 2026-11-20 — OpenZFS 04편을 솔루션 소개로 바꾸고 내부 동작 글을 05편으로 이동

- 11-19에 올린 OpenZFS 글은 블록 트리와 copy-on-write 같은 내부 동작 해설이었습니다. 원한 것은 솔루션 관점의 소개여서 `04-openzfs`를 새로 썼습니다. OpenZFS가 해 주는 일, 이론 한계와 실용 권고, 공개된 운영 규모(ORNL Orion, TrueNAS V-Series, AWS FSx for OpenZFS 등), 기반 제품과 서비스, 사용 사례, 맞지 않는 경우를 표 중심으로 다룹니다. 도식은 flow 1장입니다.
- 내부 동작 글은 지우지 않고 `05-openzfs-internals`(공개 URL `/media-nas/05-openzfs-internals/`)로 옮겼습니다. `/media-nas/04-openzfs/`는 이제 새 글을 가리킵니다. 02·03편의 링크를 05편으로 고쳤습니다.
- 근거는 2026-11-20에 OpenZFS 2.4.4 소스 상수와 공식 문서, TrueNAS·Proxmox·AWS·QNAP 문서, ORNL·LLNL 공개 자료로 확인했습니다. Claude 초안 → Astra(`gpt-6-astra`, xhigh, 조사 보고서 첨부) 재작성 → 기계 대조와 직접 읽기 순서로 만들었고 독립 검증은 붙이지 않았습니다.

## 2026-11-19 — ZFS 미디어 NAS에 OpenZFS 해설 04편 추가

- `content/data/media-nas/04-openzfs/`를 새로 만들었습니다(공개 URL `/media-nas/04-openzfs/`). 블록 트리와 copy-on-write에서 스냅샷, 증분 send, 무결성, RAIDZ 공간 계산이 어떻게 나오는지와 feature flag·vdev 제거 제약, Sun에서 2.4.4까지의 계보를 다룹니다. 도식은 flow 2장과 lane 1장입니다.
- 근거는 2026-11-19에 OpenZFS 2.3.9·2.4.4 소스와 man 페이지, 릴리스 노트, GitHub 이슈로 확인했습니다. Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`, 조사 보고서 두 건을 사실 확인용으로 첨부) 전면 재작성 → 기계 대조와 문장 단위 대조(사실 오류 0) → Astra 보정 1회 순서로 만들었습니다.
- 02편의 "풀은 80%를 넘기면 느려진다"는 문장을 고쳤습니다. 현재 OpenZFS 문서의 권고는 빈 공간 10% 이상이고 80% 기준은 공식 문서에서 찾지 못했습니다. 03편 도입부에 04편 링크를 넣었습니다.

## 2026-11-18 — 데이터·스토리지에 ZFS 미디어 NAS 분류 추가

- `content/data/media-nas/`를 새로 만들었습니다(공개 URL `/media-nas/`). 01은 TrueNAS V-Series의 All-Flash·Hybrid Flash·Hybrid Cache 구성별 공식 상한을 Gb/s로 환산하고 SMB 편집 워크로드의 추정 범위, 편집자 수와 코덱별 최소 요구를 다룹니다. 02는 1PB를 플래시 200TB와 HDD 800TB로 나눌 때 풀 두 개와 단일 풀 special vdev 방식, 드라이브 수와 가용 용량을 다룹니다. 데이터·스토리지 색인에 링크를 더했습니다.
- 근거는 2026-11-17에 TrueNAS 데이터시트·제품 페이지·문서, OpenZFS man 페이지, 코덱 제조사 표, 제3자 측정으로 확인했고 직접 측정한 값은 없습니다. 기준 버전은 TrueNAS 25.10.8입니다. 현실 범위와 드라이브 산정은 글의 추정·계산이며 본문에 그렇게 표시했습니다.
- 도식은 글마다 세 장입니다. 01은 요청 경로(flow), 공식 상한과 추정 범위(lane), 캐시 장치가 경로에 들어오는 조건(flow)이고, 02는 풀 두 개와 단일 풀을 같은 배치로 그린 flow 두 장과 포맷별 스트림 데이터율(lane)입니다. lint와 lane 스모크는 통과했고 브라우저 화면 확인은 하지 못했습니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`) 전면 재작성 → URL·인라인 코드·shortcode·수치 기계 대조와 문장 단위 의미 대조(사실 오류 0) → Astra 보정 1회 순서로 만들었습니다. 실행 기록은 `_workspace/structure-2026-11-17-media-nas/`에 있습니다.
- 같은 날 두 편을 절반 이하로 줄였다가(8ece053) 구조와 대역폭 서술이 너무 많이 빠져 되돌렸습니다. 본문은 첫 Astra 판 그대로이고, 절마다 펼쳐져 있던 `근거와 조건` 표 일곱 개만 접힌 블록으로 바꿨습니다.
- 03편 `03-zfs-truenas-architecture`를 더했습니다. ZFS가 메모리를 쓰기 버퍼와 읽기 캐시로 쓰는 방식(트랜잭션 그룹, dirty 버퍼 한도, ARC, 프리페치, L2ARC)과 TrueNAS의 프로토콜 구현, 듀얼 컨트롤러 HA 전환 순서를 OpenZFS 2.3.9 man 페이지와 소스, TrueNAS 25.10.8 소스로 확인한 기본값과 함께 다룹니다. 도식은 flow 2장, seq 1장, lane 1장입니다.
- 01편에 `편집실 규모별 V-Series 권장 구성` 절을 더했습니다. V140 Hybrid Cache, V160 Hybrid Flash, V160 All-Flash의 사양 표와 구성별로 감당하는 편집실 규모, 견적제 가격과 1PB 구성의 예산 추정(공식 견적 아님)을 담았습니다. SMB 추정 표에는 공식 상한 열을 넣었고, L2ARC를 "밀려난 블록을 받는 캐시"로 쓴 문장을 소스 주석에 맞게 고쳤습니다(01·02편).

## 2026-11-18 — 블록 스토리지에 Mayastor·LINSTOR·SupremeRAID 최대 성능 비교 추가

- `content/data/block-storage/09-mayastor-linstor-supremeraid/`를 새로 만들고 스토리지 색인에서 잇습니다. OpenEBS Mayastor 2.12.2, LINSTOR 1.35.3·DRBD 9.3.4(piraeus-operator 2.12.1), Graid SupremeRAID 드라이버 2.0.1의 쓰기 경로와 장애 뒤 사본 판정 방식을 설명하고, 공개된 IOPS·스루풋을 볼륨 하나·클러스터 합계·서버 한 대로 나눠 측정 조건과 함께 실었습니다. Graid의 2026-07-15 "1억 IOPS" 발표는 GPU가 직접 내는 512바이트 I/O 경로의 벤더 수치라는 점과 공개되지 않은 조건을 따로 적었습니다.
- 근거는 2026-11-17에 릴리스 노트·공식 문서·소스(Mayastor io-engine과 control-plane v2.12.2, piraeus-operator, linstor-csi)·벤더 자료·제3자 측정으로 확인했고, 직접 측정한 값은 없습니다. 조사 보고서 세 편은 로컬 `_workspace/research-2026-11-17-nvmeof-maxperf/`에 있습니다.
- 도식은 flow 4장(Mayastor·DRBD 쓰기 경로, SupremeRAID 노드 내부, 노드 안 RAID와 노드 간 복제의 조합)과 seq 1장(replica 실패 때 etcd 기록과 응답의 순서)입니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`) 전면 재작성(조사 보고서를 사실 확인용으로 함께 제공) → URL·인라인 코드·shortcode·표 행·수치 기계 대조와 문장 대조 순으로 만들었습니다. 재작성본이 본문에서 대표 수치를 접힌 표로만 내려 보낸 Mayastor·LINSTOR 절에는 조건을 붙인 대표 수치 표를 직접 더했습니다. 실행 기록은 `_workspace/structure-2026-11-17-nvmeof-maxperf/`에 있습니다.
- 글이 길고 불필요한 내용이 많다는 저자 평가에 따라 Astra xhigh로 한 번 더 재작성해 분량을 40%로 줄였습니다(43,672바이트 → 17,489바이트, 354줄 → 172줄). 접힌 근거 표 세 개와 설정 표 두 개, KIOXIA·NVIDIA 배경, 저널·라이선스·에디션 세부를 뺐고 비교 표 두 개를 하나로 합쳤으며 참고 자료는 43개에서 18개가 됐습니다. 제목은 「Mayastor·LINSTOR·SupremeRAID의 NVMe 성능과 선택 조건」으로 바뀌었습니다. 남은 URL·인라인 코드·수치는 줄이기 전 글과 대조해 새로 생긴 값이 없음을 확인했습니다. 줄이기 전 글은 커밋 `ac1e6dc`에 있습니다.

## 2026-11-17 — Cloudflare 2025~2026년 LLM·에이전트 글 30편 추가

- 2025~2026년 Cloudflare AI 글 가운데 LLM 서빙·추론 인프라, 에이전트 실행 기반, MCP 연동, 사내 AI 엔지니어링(코드 리뷰·표준 검사·소프트웨어 팩토리), AIOps·보안 자동화를 다룬 엔지니어링 글 30편을 골랐습니다. AI 크롤러·콘텐츠 정책, 봇 판별, 제품 출시 공지, 인수 소식, 보안 제품 홍보 글은 뺐습니다.
- 만드는 방법은 11-16 인프라 36편과 같습니다. 원문 전문으로 Codex(`gpt-6.1-sol`, high)가 초안을 쓰고 Astra(`gpt-6-astra`, xhigh)가 원문과 함께 전면 재작성했습니다. FATAL이 나온 1편은 보정을 거쳐 통과했고, 그 글에 몰린 해요체 27곳을 합쇼체로 고쳤습니다.
- 요약에 있는 숫자 가운데 원문 문자열과 바로 맞지 않는 것을 30편 모두 뽑아 원문과 대조했습니다. 모두 단위 환산(million→만, billion→억)이거나 원문 표현(nine cents, three quarters)을 숫자로 옮긴 것이었습니다.

## 2026-11-16 — Cloudflare 2025~2026년 인프라 글 36편 추가

- 2025~2026년 Cloudflare 블로그에서 아직 다루지 않은 인프라 글 74편 가운데 자사 시스템을 만들고 운영한 엔지니어링 글과 장애 보고 36편을 골랐습니다. 제품 출시 공지, 스타트업·행사 홍보, Radar 결산은 뺐습니다.
- curl로 받은 원문 전문으로 Codex(`gpt-6.1-sol`, high, `--sandbox read-only`)가 초안을 쓰고, 형식 검사 뒤 Astra(`gpt-6-astra`, xhigh)가 원문과 함께 전면 재작성했습니다. 결정적 검증에서 FATAL이 나온 6편은 보정을 한 번 더 거쳤고 36편 모두 통과했습니다.
- 재작성본에 섞인 해요체 6곳을 합쇼체로 고쳤습니다. 표본 2편(2025-03-21 R2 장애, Atlantis 재시작 Kubernetes 설정)을 원문과 대조했고 사실 오류는 없었습니다.
- 새 글이 들어가면서 Cloudflare 분류별 글 순서(weight)를 게시일 순으로 다시 매겼습니다.

## 2026-11-14 — AI 도구에 pstack 조사 글 추가

- `content/engineering/ai-tools/07-pstack/`를 새로 만들고 AI 도구 색인에서 잇습니다. Lauren Tan(poteto)이 Cursor 플러그인 모노레포 `cursor/plugins`의 `pstack/`으로 공개한 에이전트 스킬 묶음(v0.15.36)을 다룹니다. `poteto-mode` 라우터와 플레이북 23개·원칙 24개, Feature 플레이북의 진행 순서, Claude Code 공식 하네스와 `michael-denyer/pstack-claude` 포트(v0.9.138)의 차이, 포트 이슈 #264·#310·#387과 비용 비평, superpowers·gstack·oh-my-claudecode와의 비교 표를 실었습니다.
- 근거는 2026-11-14에 GitHub 저장소 원문(README, SKILL.md, plugin.json, 이슈)과 저자의 X 글로 확인했고, 직접 설치해 돌려 보지는 않았습니다. 처음 검색에서 별개 프로젝트로 보였던 `backnotprop/pstack`은 원본 미러였고, 원본에 plan·execute·review나 init·doctor 스킬은 없었습니다. 확인하지 못한 항목은 글 끝에 따로 적었습니다. 조사 보고서는 로컬 `_workspace/structure-2026-11-14-pstack/research.md`에 있습니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`) 전면 재작성(조사 보고서를 사실 확인용으로 함께 제공) → URL·인라인 코드·수치·frontmatter 기계 대조와 문장 대조 순으로 만들었습니다. 저자의 "capable yet stupid" 비유에서 한쪽이 빠진 구절 하나만 직접 되살렸습니다.
- Feature 플레이북 절에 flow 도식 한 장을 더했습니다. 메인 에이전트가 설계와 검증을 맡고 코드 작성만 구현 모델이나 arena 후보에 넘기는 역할 분담을 그렸고, 단계 목록은 그대로 두었습니다.
- 글이 길다는 저자 평가에 따라 Astra xhigh로 한 번 더 재작성해 분량을 53%로 줄였습니다(공백 제외 10,190자 → 5,388자). 원칙·플레이북 이름 나열, 도식과 겹치는 8단계 목록, superpowers·gstack·oh-my-claudecode 비교 표, 미러 저장소와 스캐너 지적, 확인하지 못한 항목 목록을 뺐고 제목은 「07 pstack의 작업 위임과 검증」으로 바뀌었습니다. 남은 URL·코드·수치는 줄이기 전 글과 대조해 새로 생긴 값이 없음을 확인했습니다. 줄이기 전 글은 커밋 `faa1d01`에 있습니다. 이어서 저자 요청으로 superpowers·gstack·oh-my-claudecode 비교 표와 그 출처 줄은 되살렸습니다.
- 직접 설치해 돌린 결과를 「작은 과제 하나로 돌려 본 네 조건」 절로 더했습니다. Claude Code 2.1.325에서 원본 하네스와 pstack-claude 포트를 시험용 저장소에 `--scope local`로 설치하고, Node CLI에 `--json` 옵션을 넣는 과제를 pstack 없음·원본+`/pstack:poteto-mode`·포트+`/pstack:poteto-mode`·포트 훅만의 네 조건으로 `claude -p`(sonnet, 사용자 전역 설정 제외)에서 한 번씩 돌렸습니다. 비용은 0.09·0.30·0.17·0.11달러였고 네 조건 모두 테스트가 통과했습니다. todo 목록 규칙과 원칙 인용 규칙이 지켜지지 않은 경우, 훅만으로는 라우터가 열리지 않은 경우를 적었습니다. 실행 기록(stream-json)은 로컬 `_workspace/structure-2026-11-14-pstack/trial/`에 있고, 시험 뒤 플러그인은 제거했습니다. 이 절은 처음에 Codex 사용량 한도 때문에 Claude 초안으로 올렸다가, 한도가 풀린 뒤 Astra xhigh로 이 절만 퇴고했습니다(표의 행·열·수치 유지, 소제목은 「작은 과제 하나로 비교한 네 조건」으로 변경). 설치 성공 여부가 흐려진 문장 하나는 직접 되돌렸습니다.
- 과제를 키운 두 번째 시험을 같은 절에 더하고 절 제목을 「두 과제로 비교한 네 조건」으로 바꿨습니다. 소스 11개짜리 할 일 관리 CLI에 SPEC.md(의존 관계·반복 작업·v2 마이그레이션·undo)를 구현하는 과제이고, 에이전트에게 보여 주지 않는 수용 테스트 45개로 채점했습니다(참조 구현 45/45, 구현 전 7/45). 네 조건을 두 번씩 돌린 여덟 번 모두 45/45였고 비용은 pstack 없음 평균 0.39달러, pstack 설치 조건 0.45~0.49달러였습니다. `/pstack:poteto-mode`를 붙인 실행도 서브에이전트·플레이북·원칙 스킬을 열지 않아 pstack이 겨냥하는 상황은 시험하지 못했다고 적었습니다. 시드·명세·숨은 테스트·실행 기록은 로컬 `_workspace/structure-2026-11-14-pstack/trial-big/`에 있습니다. 기존 절과 합쳐 Astra xhigh로 퇴고했고 보정은 필요 없었습니다.
- 세 번째 시험을 더하고 절 제목을 「세 과제로 비교한 네 조건」으로 바꿨습니다. 두 번째 시험의 참조 구현에 버그 여섯 개를 심고(자체 테스트 28개는 통과), 모호한 사용자 제보 세 건만 준 뒤 메인 모델 opus로 네 조건을 두 번씩 돌렸습니다. 버그별 숨은 테스트 16개로 채점했고, 버그 하나를 되돌리면 그 버그의 테스트만 통과로 바뀌는 것을 미리 확인했습니다. 제보된 버그 셋은 여덟 번 모두 고쳤습니다. 제보에 없는 버그 셋은 pstack 없는 조건이 두 번 모두 고쳤고, pstack 설치 조건은 여섯 번 중 네 번이 재현하고도 요청 범위 밖이라며 보고만 했습니다. 비용은 pstack 없음 평균 0.42달러, 설치 조건 0.60~0.97달러였습니다. 어느 처리가 나은지는 정할 수 없다고 본문에 적었습니다. 정답 파일 누출이 없었는지 실행 기록에서 확인했습니다. 버그 정답표·제보문·숨은 테스트·실행 기록은 로컬 `_workspace/structure-2026-11-14-pstack/trial-bugs/`에 있습니다. 세 시험을 한 절로 합치며 Astra xhigh로 다시 퇴고했고, 앞의 두 시험 산문은 줄였습니다.

## 2026-11-10 — 타사 테크블로그에 Anthropic 추가

- `content/external/anthropic/`을 새로 만들고 타사 테크블로그 색인에서 잇습니다. 첫 문서는 claude.dev 블로그의 「Safely scaling multi-agent teams with Claude Fable 5.2」(2026-11-09) 요약입니다. Fable 5.2 초기 버전 에이전트 1,000개가 Prove2Me와 연구자 지휘 없이 Git과 공유 Postgres만으로 페르마의 마지막 정리를 28.7시간에 다시 형식화한 실험으로, 하네스 구성, 샌드박스 일곱 가지·실시간 분류기·오프라인 모니터의 안전 경계, 리드가 만든 다섯 테이블과 Langlands–Tunnell 태스크 트리를 정리했습니다.
- 원문은 차단 시 팀 전체가 멈춘다는 일반 정책과, 이번 실행은 리드 차단만 실행을 끝낸다는 설정을 따로 적습니다. 두 설명의 관계를 원문이 밝히지 않아 본문에 요약자 주로 남겼습니다.
- 원문은 Chrome으로 읽고 검증용 사본을 로컬 `_workspace/fable-multiagent-2026-11-10/source.md`에만 두었습니다. Claude 초안 → 워크플로 검증(수치·사실 / 주장 강도 / 누락 3관점, 관점별 반박 검증) → 반영 → Astra(`gpt-6-astra`, xhigh) 전면 재작성 → 워크플로 재검증(초안 대비 보존을 더한 4관점) → 보정 1회 순으로 만들었습니다. 검증에서 확정된 오류는 없었고, 보정은 기각됐지만 강도가 바뀐 표현 두 곳("보여 준다", "끝내기 어렵다")을 원문 수준("시사한다", "불가능하다")으로 되돌리고 리드 인용의 "솔직히"를 되살린 것입니다.

## 2026-11-10 — HyperDX·ClickStack에 타사 사례 분류와 게임듀오 사례 추가

- `content/observability/hyperdx/cases/`를 새로 만들고 HyperDX·ClickStack 색인에서 잇습니다. 다른 회사의 ClickStack 구축·운영 공개 사례를 우리 설계 문서와 대조하려고 모으는 자리입니다.
- 첫 문서는 AWS 기술 블로그의 게임듀오 사례(2026-11-10, 서창민·이은학)입니다. 250대 넘는 게임 서버의 로그·트레이스를 SaaS에서 EC2 기반 ClickStack으로 옮기면서 Loki를 접은 이유, 게이트웨이가 S3에 먼저 쓰고 응답하는 S3+SQS 버퍼, EBS 핫(로그 7일)·S3 콜드(180일) 티어링, 카나리·데드맨·정합성 점검, TTL 변경·머지 예약·자동 컬럼 통계로 겪은 장애를 요약했습니다. 끝에서 우리 EBS·S3 티어링·용량 산정 문서로 잇습니다.
- 원문은 Chrome으로 읽었습니다. Claude 초안 → Astra(`gpt-6-astra`, xhigh) 전면 재작성 → 코드 블록·수치·앵커·표 기계 대조와 문장 대조 순으로 만들었고, 보정은 필요 없었습니다.

## 2026-11-10 — 네이버에 n3r OIDC 발표 요약 추가

- NAVER Engineering Day 10th 공개 세션 「로그인 화면, 이제 만들지 마세요 - n3r OIDC」(YouTube, 2026-11-08 공개, 약 32분)를 `content/external/naver/n3r-oidc.md`에 요약했습니다. 사내 쿠버네티스 플랫폼 n3r의 IAM을 OIDC 프로바이더로 열면서 내린 네 가지 설계 결정(프로젝트 접두사 groups와 프로젝트별 roles 클레임, 클라이언트 등록 주체로 정하는 audience, 토큰의 롤만 보는 인가, introspection 없이 짧은 액세스 토큰 수명)과 트레이드오프가 중심입니다.
- 본문은 YouTube 한국어 자동 자막(306구간)을 Chrome 스크립트 패널에서 받아 썼습니다. timedtext API는 빈 응답을 돌려줬습니다. n3r→NCR, 사번→4번, 감사 로그→오딘로그 같은 인식 오류를 문맥으로 고친 전사본은 로컬 `_workspace/n3r-oidc-2026-11-10/transcript.md`에만 두고 게시하지 않았습니다. 슬라이드에만 있던 설정 예와 토큰 예시 값은 요약에 없습니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh) 전면 재작성(전사본을 사실 확인용으로 함께 제공) → 전사본 대조 순으로 만들었고 보정은 필요 없었습니다.

## 2026-11-10 — 타사 테크블로그에 올리브영·여기어때 온콜 사례 추가

- Amazon Connect `StartOutboundVoiceContact`로 장애 전화를 거는 국내 사례 두 편을 요약했습니다. 올리브영(2025-12-24, SES·SQS·Lambda 서버리스, Google Groups와 플러스 어드레싱으로 수신자 식별)은 `content/external/oliveyoung/`에, 여기어때(2025-12-16, Grafana OnCall 당번표·ELBv2 직접 감지·Slack 전화 중지 버튼)는 `content/external/yeogi/`에 두고 두 문서가 서로를 잇습니다. 분류 색인에도 두 출처를 더했습니다.
- 여기어때 블로그는 WebFetch에 403을 돌려줘서 두 원문 모두 Chrome으로 읽었습니다. 여기어때 원문의 values.yaml 예시는 `ingress.enabled: true`인데 본문은 Ingress를 껐다고 설명하므로, 요약에 그 불일치를 주의로 남겼습니다.
- Claude 초안 → Astra(`gpt-6-astra`, xhigh) 전면 재작성 → Claude 원문 대조 → 보정 1회(올리브영의 "수신 확인 절차를 두지 않는다"는 원문에 없는 단정이라 "원문에 나오지 않는다"로 낮춤) 순으로 만들었습니다. 실행 기록은 `_workspace/structure-2026-11-10-oncall/`에 있습니다.
- 두 설계를 항목 17개로 나란히 놓은 비교 문서 `content/external/oncall-amazon-connect-comparison.md`를 더했습니다. 여기어때 원문 이후 Grafana OnCall OSS가 2026-03-24 아카이브된 사실은 Grafana 공식 블로그·문서로 확인해 출처와 함께 실었고, 여기어때의 Connect 직접 호출 경로가 Cloud Connection 종료와 무관해 보인다는 부분은 추정으로 표시했습니다. 같은 방식(초안 → Astra xhigh → 대조)으로 만들었고 보정은 필요 없었습니다.

## 2026-11-14 — 타사 테크블로그에 우아한형제들·카카오·LY·토스 추가

- 네 블로그의 전체 글 목록을 모아 Uber와 같은 기준으로 분류했습니다. 우아한형제들 538편, 카카오 511편, LY 591편(LY Tech Blog 215편과 구 LINE Engineering 376편), 토스 407편입니다. 인프라(컴퓨트·관측성·신뢰성·데이터베이스·CI·네트워크·보안)와 AI(LLM 에이전트·ML 플랫폼) 글을 고르고 데이터 플랫폼, 응용 ML 모델링, 프런트엔드·모바일·디자인, 채용·조직·행사 글은 뺐습니다.
- 처음에는 2020년 이후 글을 요약하다가 저자 요청으로 새로 더하는 글은 2022년 이후로 한정했습니다. 이미 쓴 2020~2021년 글은 남겼습니다. 블로그마다 Uber와 같은 아홉 분류 폴더(`content/external/<블로그>/<분류>/`)에 한 편씩 두었습니다.
- 네 블로그는 curl로 본문을 받을 수 있어 원문 전문을 스크립트로 텍스트화한 뒤 요약했습니다. 행사 안내·영상 페이지처럼 본문이 없거나 기술 내용이 없는 글, 같은 글의 번역판은 건너뛰었습니다.
- 네 블로그 요약 181편을 원문 전문과 함께 Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)로 제목·절 구성·문장을 전면 재작성했습니다. Uber 대조에서 반복된 헤지 누락 유형(예시를 규칙으로, 계획을 한 일로, 이유 하나를 유일한 이유로)을 금지 항목에 넣었고, 결정적 검증에서 FATAL 0인 후보만 반영했습니다. 실행 기록은 `_workspace/structure-2026-11-14-kr-blogs/`에 있습니다.
- 쿠팡 엔지니어링 블로그 8편과 Netflix TechBlog 2022년 이후 인프라·AI 글 55편을 더했습니다. 두 곳은 Medium이라 curl이 막혀 Chrome으로 한 편씩 읽고 영어 상세 노트를 남겼고, 그 노트와 함께 62편을 Astra로 재작성했습니다. Codex 사용량 한도에 걸린 1편(RDS→Aurora 이전)은 재작성 전 요약을 그대로 둡니다.
- Cloudflare 블로그 2022년 이후 글 가운데 자사 장애·포스트모템 37편과 자기 인프라를 만들고 운영한 엔지니어링 글 50편을 골라 요약했습니다. 제품 출시·홍보, 분기별 인터넷 동향 리뷰, 고객용 기능 소개는 뺐습니다. curl로 받은 원문 전문을 바탕으로 썼고, Astra 재작성은 Codex 한도가 풀린 뒤 진행합니다.
- 국내 4곳 175편, Cloudflare 87편, Netflix·쿠팡 가운데 Medium RSS로 본문을 받을 수 있던 31편을 원문 전문과 직접 대조했습니다. 293편에서 중간 27건, 낮음 76건이 나왔고, 대부분 최소 교체로 고쳤습니다. 많았던 유형은 계획·추정·가정을 이미 한 일로 쓴 문장, 원문에 없는 인과, 주체가 바뀐 서술, 표 값의 작은 어긋남입니다. RSS 발행 시각으로 바뀐 Netflix 게시일 2건은 원문 페이지 표시 날짜로 되돌렸습니다. Netflix·쿠팡 나머지 32편은 Chrome으로 따로 대조합니다.
- 나머지 Netflix·쿠팡 32편을 Chrome으로 원문 페이지와 대조했습니다. 결함은 모두 낮음 12건이었고, 원문과 뜻이 어긋난 4문장만 고쳤습니다.
- Cloudflare 87편을 원문 전문과 함께 Astra(gpt-6-astra xhigh, read-only)로 다시 썼습니다. 결정적 검증에서 FATAL이 나온 글은 보정을 한 번 더 거쳤고, 87편 모두 통과했습니다. 표본 3편(2025-11-18 장애, Go arm64 컴파일러 버그, 2022년 7월 SMS 피싱)을 원문과 대조했는데 사실 오류는 없었습니다. 재작성본에 섞인 해요체 4곳은 합쇼체로 고쳤습니다. 한도에 막혀 있던 Netflix RDS→Aurora 1편도 이때 보정해 반영했습니다.

## 2026-11-10 — 타사 테크블로그에 Uber 추가

- Uber 엔지니어링 블로그 777편 가운데 게시일이 있는 745편을 제목과 태그로 분류했고, 인프라(컴퓨트·Kubernetes, 관측성, 신뢰성, 데이터베이스, CI·개발자 도구, 서비스 아키텍처, 네트워크·보안)와 AI(GenAI 에이전트, ML 플랫폼) 글 206편을 골랐습니다. 데이터 플랫폼, 응용 ML 모델링, AI Labs 연구, 모바일·웹, 조직 소개 글은 제외했습니다.
- `content/external/uber/` 아래 아홉 분류로 나눴습니다. 2020년 이후 155편 가운데 153편을 한 편씩 요약했습니다. 나머지 2편(Prompt Engineering Toolkit, Offline Inferences)은 Uber 페이지에 본문이 나오지 않아서, 2019년 이전 51편과 함께 분류 색인에 원문 링크로만 실었습니다.
- 요약 153편은 영어 원문 자료와 함께 Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)로 제목·절 구성·문장을 전면 재작성했습니다. 원문 자료는 처음 7편만 전문이고, 나머지 146편은 사실·수치·예시를 풀어 쓴 영어 상세 노트입니다. 전문을 그대로 옮겨 적는 출력이 차단돼서 바꿨습니다. 결정적 검증(frontmatter·callout·details 표 행·URL·코드·앵커·제목 콜론·헤딩 말투)에서 FATAL 0인 후보만 반영했고, 1편은 보정 1회 뒤 통과했습니다. 표본 5편을 원문과 사실 대조했더니 수치 오류는 없었고, 인과 과장 1건과 근거 없는 표 값 1건은 직접 고쳤습니다. 실행 기록은 `_workspace/structure-2026-11-10-uber-summaries/`에 있습니다.
- 저자 검토로 22편을 지웠습니다. 짧은 공지·릴리스 노트 5편, 법무·장보기·송장·재무·기획·디자인·라벨링 같은 현업 부서용 GenAI 앱 8편, ML 모델링·연구 쪽 5편, 사무실 네트워크·인보이스 서비스 이전·보안 훈련 같은 사내 IT·도메인 글 4편입니다. 선별 목록에서도 빼서 분류 색인에 원문 링크로 남기지 않았습니다. 남은 분량은 184편이고, 그중 요약은 131편입니다.
- 이어서 13편을 더 지웠습니다. 인프라와 거리가 있는 9편(DragonCrawl, PerfInsights, FixrLeak, JUnit 5 이전, Piranha, Neuropod, OCI Ampere 협업, 지속가능 엔지니어링, uVitals)과, 뒤 글이 같은 주제를 대신하는 4편(Java 불안정 테스트 2021, Edge Gateway 첫 글, Horovod on Ray, XGBoost on Ray)입니다. 2019년 이전 원문 링크도 폐기된 프로젝트, 공지성 글, 뒤 글이 대신하는 글 16개와 본문 없는 2개를 빼고 35개만 남겼습니다. 최종 분량은 선별 153편, 요약 118편입니다.
- Uber 블로그는 curl 요청에 406을 돌려주므로 본문은 Chrome으로 읽었습니다. 여러 탭으로 함께 열면 보안 검사 페이지가 떠서, 브라우저 작업은 한두 개로 제한해 돌렸습니다.

## 2026-11-09 — 한 요청의 여행 5편을 3편으로 합치고 response flag 절 추가

- 저자 결정으로 다섯 편을 세 편으로 합쳤습니다. 「01 연결 너머의 길 — NLB에서 사이드카 15006까지」(01+02, `/study/istio-mesh/01-to-the-gateway/`), 「02 요청마다 달라지는 길 — 사이드카 통신과 L7 제어」(03+04, `/study/istio-mesh/02-between-proxies/`), 「03 두 프록시의 발자국 — 메트릭·로그·트레이스」(05, `/study/istio-mesh/03-traces-left-behind/`)입니다. 이전 주소(`/study/istio-mesh/0N-…/`, `/istio/mesh-traffic/0N-…/`)는 모두 aliases로 새 주소에 연결했고 앵커 id는 그대로입니다. 그림 24장도 모두 옮겼습니다.
- 2편에 Envoy response flag 절을 새로 넣었습니다. UH·UF·URX·UT·UO·NR·NC·UC·DC를 뜻, 주로 찍히는 쪽(호출 쪽/대상 쪽 사이드카), 대표 장면으로 정리하고 나머지 flag는 접힌 블록에 두었습니다. Envoy 1.39 문서와 소스로 확인했고, 실측하지 않은 장면은 추정으로 표시했습니다(`_workspace/istio-merge-2026-11-09/research-flags.md`).
- sonnet 병합 초안 → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`) 전면 재작성(명사구 제목 규칙, 분량 85~110% 유지) → sonnet 검증 → 보정 1회 순으로 만들었습니다. 1편에서 Astra가 근거 표 링크를 다른 글로 바꾼 것과 2편의 절 배치를 보정에서 바로잡았습니다. 실행 기록은 `_workspace/structure-2026-11-09-istio-merge/`에 있습니다.

## 2026-11-08 — 한 요청의 여행 본문 보충과 istiod·xDS 아키텍처 그림

- 그림 중심 개편에서 너무 많이 잘렸다는 저자 평가에 따라 다섯 편의 보이는 본문을 약 1.5배로 늘렸습니다(공백 제외 13,874자 → 21,253자). 개편 전 원고에서 확인 명령(`istioctl proxy-config`, iptables 등), 짧은 YAML 예, 그림만으로 안 보이는 인과와 기본값·함정, 사이드카와 ambient 대조를 골라 되살렸고 절마다 접힌 근거 표를 다시 달았습니다. 그림·제목·소제목·앵커는 그대로입니다. 분량 측정 스크립트와 브리프는 `_workspace/istio-visual-expand-2026-11-08/`에 있습니다.
- 02편에 istiod가 Kubernetes API를 watch하고 ingress gateway와 사이드카 Envoy에 xDS로 설정과 인증서를 내려보내는 아키텍처 그림을 더했습니다. Istio 공식 아키텍처 그림(사이드카 모드)의 배치(위 데이터 플레인 Ingress → Service A → Service B → Egress, 아래 istiod)를 따라 flow로 다시 그렸고, Ingress 자리에 ingress gateway를, istiod 옆에 Kubernetes API를 더했습니다.

## 2026-11-09 — 로깅에 VictoriaLogs 스토리지 내부 구조 시리즈 추가

- Write-Ahead 블로그의 VictoriaLogs 스토리지 내부 구조 시리즈 1편(데이터 모델, 2026-11-07)을 읽고 `content/observability/logs/victorialogs-internals/`에 시리즈 묶음 페이지와 1편 정리를 두었습니다. 로그 한 줄이 필드 가방, 스트림 해시, 일 파티션을 거쳐 datadb·indexdb로 갈라지는 흐름을 flow 도식 한 장으로 그렸습니다.
- 1편 본문은 Claude 초안을 Astra xhigh가 전면 재작성하고 보정 1회를 거쳤습니다. 첫 재작성(초안만 입력)은 사실은 맞았지만 단정문만 늘어 딱딱하다는 평가를 받아, 영어 원문 전문을 참고 자료로 함께 넘기고 원문의 비유와 어조를 살리도록 지시를 바꿔 다시 돌렸습니다. 실행 기록과 편집 전 초안은 로컬 `_workspace/structure-2026-11-09-victorialogs-data-model{,-v2}/`에 있습니다. 시리즈 묶음 페이지는 색인 성격이라 재작성하지 않았습니다.
- 원문 시리즈와 별도로 `es-vs-victorialogs/`에 Elasticsearch와 VictoriaLogs의 저장 구조를 같은 배치의 flow 도식 두 장으로 나란히 놓고, 자원 차이가 생기는 지점과 벤치마크 조건을 표로 정리한 비교 글을 두었습니다. 근거는 2026-11-09에 공식 문서·소스·벤치 저장소를 직접 확인했고(VictoriaLogs v1.53.0, Elasticsearch 9.5.6 기준), 벤더 주장과 구조상 추정을 본문에서 구분했습니다. 출처 URL이 없는 일화 한 건은 뺐습니다.
- 로깅 색인과 VictoriaLogs 비교 글에서 새 시리즈로 가는 링크를 추가했습니다. Hugo 0.164.0 빌드, 내비게이션 검사, 도식 spec-lint를 통과했습니다.

## 2026-11-08 — 타사 테크블로그에 티맵모빌리티 추가

- 티맵모빌리티 테크노트(브런치 @tmapmobility) 29편 가운데 지도·측위·경로탐색 엔진, 실시간 데이터 파이프라인, 클라우드 인프라, 보안에 해당하는 18편을 `content/external/tmap/blog/`에 한 편씩 요약했습니다. 형식은 쏘카·당근 요약과 같고, 목록은 게시일 최신순입니다.
- 티맵 앱과 지도 서버가 어떻게 이어지는지를 관련 글 14편의 단서로 진단한 문서를 `content/external/tmap/server-connectivity.md`로 두었습니다. 원문이 지속 연결 방식을 밝히지 않는다는 점을 먼저 적고, 드러난 패턴과 알 수 없는 영역을 나눴습니다.
- 브런치는 curl 요청을 로그인 페이지로 돌려보내므로 본문은 Chrome으로 읽었습니다. 타사 테크블로그 색인과 홈 소개에 티맵 링크를 추가했고, Hugo 0.164.0 빌드와 내비게이션 검사를 통과했습니다.

## 2026-11-08 — 타사 테크블로그에 쏘카 추가

- 쏘카 기술 블로그(tech.socar.kr) 72편 가운데 인프라·플랫폼·데이터 파이프라인·운영에 해당하는 20편을 골라 `content/external/socar/blog/`에 한 편씩 요약했습니다. 형식은 당근 블로그 요약과 같고, 목록은 게시일 최신순입니다.
- 차량 관제 장치와 서버, 스마트폰이 이어지는 구조를 관련 글 일곱 편에서 추려 다시 그린 진단 문서를 `content/external/socar/device-connectivity.md`로 두었습니다. 원문이 밝히지 않은 항목은 추정 없이 따로 모았습니다.
- 타사 테크블로그 색인과 홈 소개에 쏘카 링크를 추가했습니다. Hugo 0.164.0 빌드와 내비게이션 검사를 통과했습니다.

## 2026-11-08 — 스터디 Istio 전편을 도식 중심으로 개편

- 「한 요청의 여행」 소개와 01~05편을 핵심 그림 → 짧은 해설 → 필요한 조건 순으로 다시 썼습니다. 도식은 10개에서 23개로 늘리고, 큰 근거표·반복 설명·세부 설정 예제를 줄였습니다. 접힌 근거표와 도식을 제외한 화면 본문은 각 편이 기존의 약 21~38%입니다. 그림의 라벨·캡션을 포함한 원고 텍스트도 모든 페이지에서 절반 이하입니다.
- 첫 그림을 바로 볼 수 있도록 이 시리즈의 상단 인라인 목차를 껐습니다. 공개 URL·이전 주소 리다이렉트·본문 앵커는 유지하고, mTLS 강제 조건·재시도 범위·로그와 트레이스의 활성화 조건을 남겼습니다. 기준은 Istio 1.31.4·Envoy 1.39 계열의 사이드카 모드입니다.
- 검증 기록과 개편 전 원고는 `_workspace/istio-visual-2026-11-08/`에 있습니다. Hugo 0.166.0 빌드, 내비게이션 검사, 도식 23개 검사와 기존 테스트 17개를 통과했습니다. 1440px·390px 화면에서 첫 그림 노출·가로 넘침·확대/닫기를 확인하고, 시각 검토에서 발견한 05편의 라벨 겹침도 수정했습니다. 저장소 전체 도식 실행기는 기존 숨김 상태 JSON을 도식으로 오인해 실패했으며, 실제 `_flow`·`_seq` 파일 294개를 선별한 검사에서는 오류가 없었습니다.

## 2026-11-07 — Istio 기존 글 7편 최소 교체

- 한 요청의 여행 조사 중 찾은, Istio 1.31.4·Envoy 1.39 기준과 어긋나는 서술 9건을 문장 단위로 고쳤습니다. 11편의 앱 전달 주소(localhost → 파드 IP, 도식 두 장 포함)와 HTTP 해석 리스너, 11·13편의 "mTLS가 없으면 TCP 라벨이 빈다" 단정, 13편의 HTTP 메타데이터 교환 필터 이름, ambient 01의 15006/15008 분기 기준(source → destination port), cilium 05의 ztunnel L7 정책 동작, cilium 04의 기본 503 재시도 여부, operations 05의 NR·URX 정의, operations 06의 액세스 로그 기본값·gRPC 메시지 메트릭·`connection_security_policy` 조건입니다. 근거는 `_workspace/series-2026-11-07-istio-traffic/research/`에 있습니다.

## 2026-11-07 — 스터디 대분류 신설, 한 요청의 여행 시리즈 이동

- 최상위 대분류 「스터디」(`content/study/`)를 새로 만들고, 같은 날 Istio 하위에 올렸던 5부작을 `content/study/istio-mesh/`(`/study/istio-mesh/…`)로 옮겼습니다. 이전 주소 `/istio/mesh-traffic/…`는 `aliases`로 남겨 새 주소로 넘어갑니다. 내비게이션 검사기의 루트 섹션 목록과 테스트에 `/study/`를 더했습니다.
- 저자가 제목이 너무 사실적이라고 해서 시리즈 이름을 「한 요청의 여행」으로, 다섯 편 제목을 비유를 앞세우고 다루는 구간을 뒤에 붙인 꼴로 바꿨습니다. 예: 「02 문지기는 봉투를 열고 다시 봉인한다 — 게이트웨이에서 사이드카까지」. 본문은 바꾸지 않았습니다.
- 이어서 본문 소제목 38개도 Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)에 다섯 편을 한 번에 넘겨 같은 결로 바꿨습니다(예: 「Service 이름은 수신인, 파드 IP는 배달 주소」). 기존 앵커는 `{#id}`로 유지했습니다. 실행 기록은 `_workspace/structure-2026-11-07-istio-traffic/headings/`에 있습니다.
- 저자가 편지·우편 비유와 「A는 B」식 대응이 별로라고 해서 Astra로 한 번 더 돌렸습니다. 02·04편 제목을 「02 문을 지나 다시 길을 고른다」, 「04 요청을 읽는 곳에서 길은 달라진다」로 바꾸고 소제목은 장면을 그리는 문장으로 고쳤습니다(`headings2/`).
- 저자가 완성형 문장 대신 명사구로 끝맺는 꼴을 골라 다섯 편 제목과 소제목을 다시 지었습니다(예: 「02 다시 길을 고르는 문」, 「443에서 TLS를 푸는 Envoy」, `headings3/`). 이 꼴은 wwe 1.8.2의 기본 규칙으로 넣었습니다.

## 2026-11-07 — Istio 메시 통신 경로 5부작 추가

- Istio 분류에 하위 섹션 「메시 통신 경로」(`/istio/mesh-traffic/`, 같은 날 스터디로 이동)를 새로 만들고 다섯 편을 더했습니다. 그동안 요청 경로·게이트웨이·Envoy 기능·관측성 글에 흩어져 있던 이야기를 요청 하나의 경로로 다시 엮었습니다. 01 메시 이전의 L4·L7 통신, 02 Ingress Gateway에서 사이드카까지, 03 사이드카 사이의 통신 방식, 04 L7 프록시라서 생기는 기능, 05 메트릭·로그·트레이스 순서이며, 기준은 사이드카 모드이고 ambient는 편마다 대조로만 다룹니다. 기준 버전은 Istio 1.31.4(2026-11-06), Envoy 1.39 계열입니다. 상위 Istio 색인의 찾기 목록과 읽는 순서에 연결했습니다.
- opus 조사·초안 다섯 건을 병렬로 받고(`_workspace/series-2026-11-07-istio-traffic/`), Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)가 제목과 절 구성까지 전면 재작성했습니다. 결정적 대조와 sonnet 검증자 세 명의 지적 가운데 정보성 항목을 뺀 것을 보정 라운드 1회로 반영했습니다. 실행 기록은 `_workspace/structure-2026-11-07-istio-traffic/`에 있습니다. 조사 중 기존 글(11·13편, ambient 01, cilium 04·05, operations 05·06)에서 현재 버전과 어긋나는 서술을 찾아 조사 노트에 적었고, 기존 글은 이번에 고치지 않았습니다.

## 2026-11-01 — Cortex vs Thanos 비교 글 추가

- 메트릭 분류에 「Cortex vs Thanos 비교와 선택」(`/monitoring/cortex-vs-thanos/`)을 더했습니다. 저자가 정한 순서대로 두 솔루션을 아키텍처 도식과 함께 먼저 소개하고, 쓰기 모델·컴포넌트 대응표·외부 의존성, 한눈 비교표와 장단점 표, 공개 성능 수치, 보존·다운샘플링, 운영과 프로젝트 활동, 선택 조건을 차례로 비교합니다. 기준 버전은 Thanos v0.42.5, Cortex v1.21.1입니다. 메트릭 색인의 찾기 목록과 소개 목록에 연결했습니다.
- architect 조사 → executor 초안 → wwe 보존 윤문(`_workspace/docs-2026-11-01-071/`) → Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`) 전면 재작성 → 결정적 대조와 sonnet 검증자 지적 4건(빠진 평가 내용·도입 사례·promql-engine 한정 문장, 권고로 바뀐 문장)과 문장 6건 보정 1회 순으로 만들었습니다. 실행 기록은 `_workspace/structure-2026-11-01-cortex-thanos/`에 있습니다.

## 2026-11-01 — Cortex·Mimir·VictoriaMetrics 비교 글 추가

- 메트릭 분류에 「Cortex vs VictoriaMetrics 비교와 선택」(`/monitoring/cortex-vs-victoriametrics/`)을 더했습니다. Prometheus 뒤에 붙이는 Cortex(v1.21.1), Grafana Mimir(3.2.4), VictoriaMetrics cluster(v1.155.0)를 저장과 복제, 테넌트 경계, 메모리, 쿼리 호환, 증설과 장애, OSS·Enterprise 경계, 프로젝트 활동으로 나눠 비교합니다. 세 제품의 쓰기·조회 경로를 같은 배치의 flow 세 장으로 그렸고, 메트릭 색인의 찾기 목록과 소개 목록에 연결했습니다.
- architect 조사 보고서를 바탕으로 executor가 초안을 쓰고, Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)가 제목과 절 구성까지 전면 재작성했습니다. 결정적 대조와 sonnet 검증자의 지적 6건(헤딩 어투, 벤더 주장을 측정으로 쓴 문장, 본문에서 빠진 미확인 단서, 원본에 없던 일반론)을 보정 라운드 1회로 반영했습니다. 실행 기록은 `_workspace/structure-2026-11-01-cortex-mimir-vm/`에 있습니다.
- 같은 날 저자 검토에서 제목에 Cortex가 없고, 장단점과 벤치마크 지표가 눈에 띄지 않으며, 글이 길다는 지적을 받았습니다. 그래서 제목에 세 제품 이름을 넣고, 한눈 비교표·장단점 표·공개 벤치마크 표와 Thanos와 견준 보존(retention) 설정 표를 앞세워 464줄을 220줄로 줄였습니다. 보존 설정 값은 Thanos·Cortex·Mimir·VictoriaMetrics 공식 문서에서 다시 확인했습니다.
- 이어서 제목을 「Cortex vs VictoriaMetrics 비교와 선택」으로 바꿨습니다(URL 유지). 벤치마크 절에는 2022년 Mimir 2.2·VictoriaMetrics 1.80 기준임을 밝히고, 2022년 이후 제품별 개선 표를 더했습니다. Mimir 2.7~3.0, VictoriaMetrics v1.82~v1.133, Cortex 1.15~1.21의 릴리스 노트와 벤더 블로그에서 공개 수치를 모았고, Cortex는 공식 수치가 없다고 적었습니다. Cortex와 VictoriaMetrics를 직접 잰 유일한 공개 수치인 adidas 측정(PromCon EU 2019, DynamoDB 청크 저장 시절 Cortex)도 조건과 함께 표에 넣었습니다.
- 공개 URL도 `/monitoring/cortex-vs-victoriametrics/`로 바꾸고 page bundle을 `content/observability/metrics/cortex-vs-victoriametrics/`로 옮겼습니다. 이전 주소 `/monitoring/cortex-mimir-vs-victoriametrics/`는 `aliases`로 남겨 새 주소로 넘어갑니다.

## 2026-11-01 — SRE 01~05편 Astra 전면 재작성

- 저자가 SRE 섹션 다섯 편을 읽고 "너무 AI스럽다"고 해서 01~05편 전부를 Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)로 제목·절 구성·문단·문장·단어까지 다시 썼습니다. 지시문에 균일한 문장 길이와 종결, 같은 골격의 절, 자리를 채우는 문장, 출처 목차 순서의 나열, 방어적 조건문, 용어마다 붙는 괄호 풀이, 불릿 쪼개기를 없앨 대상으로 적었습니다. 새 제목은 「01 SRE는 운영 문제를 어떻게 엔지니어링으로 푸는가」, 「02 AI가 장애를 해결할 때 SRE는 어디서 경험을 쌓나」, 「03 USE Method로 느린 서비스의 자원 병목 좁히기」, 「04 RED Method로 요청량·실패·지연을 함께 읽는 기준」, 「05 Four Golden Signals로 사용자 영향과 한계 읽기」이며 공개 URL과 색인 링크는 유지했습니다.
- 편마다 1차 출처(영어 위키백과, Google SRE Book·Workbook 해당 장, SigNoz 원문과 GeekNews·HN 기록, Brendan Gregg USE 문서, Grafana RED 글, Prometheus 히스토그램 문서)를 프롬프트에 넣었고, 결정적 대조(frontmatter·URL·shortcode·relref·코드펜스·수치)와 sonnet 검증자 5명의 출처 대조에서 나온 지적 64건(귀속 오류, 빠진 조건과 헤지, 출처에 없는 해석 문장, 답글 관계 오류 등)을 보정 라운드 1회로 반영했습니다. 01편에는 Astra가 SRE Book의 운영 업무 50% 상한과 2020년 설문 수치를 새로 넣었는데 출처와 일치해 귀속을 붙여 남겼습니다. 실행 기록은 `_workspace/structure-2026-11-01-sre-series/`에 있습니다.

## 2026-11-01 — USE·RED·Four Golden Signals 글 추가

- SRE 03~05편을 추가했습니다. Brendan Gregg의 USE Method, Tom Wilkie의 RED Method, Google SRE Book의 Four Golden Signals를 각각 원문과 공식 계측 문서를 바탕으로 설명합니다. 자원별 점검, 요청을 세는 범위, 지연 분포와 실패 기준, 포화도의 해석을 다루며 세 글을 서로 연결했습니다.
- 자원 조사 흐름과 가상의 주문 요청 경로를 flow로, 내부 호출 재시도를 seq로 그렸습니다. RED 편에는 가정한 메트릭의 PromQL 예제와 결측 시계열·무트래픽·히스토그램 집계 조건을 함께 적었습니다. SRE 색인에 세 글을 연결했습니다.

## 2026-11-01 — SRE 두 편의 구성 개편과 도식 추가

- 01편을 「SRE는 신뢰성을 어떻게 만드는가」로 바꾸고, 신뢰성 목표·운영과 개선·토일·팀 구성 순서로 다시 썼습니다. Google SRE 자료를 바탕으로 SLI·SLO·오류 예산을 풀어 설명하고 색인의 제목과 소개를 맞췄습니다. 공개 URL은 유지했습니다.
- 02편은 댓글을 따라가던 구성을 숙련 저하의 우려·근거의 한계·반론·실무 대응으로 묶었습니다. FAA의 수동 비행 권고와 의무 규정을 구분하고, 의료 분야의 관찰연구를 SRE의 숙련 저하에 대한 직접 증거로 읽지 않도록 보완했습니다.
- 기존 flow 템플릿으로 신뢰성 개선 과정과 비운영 환경의 장애 대응 훈련을 한 장씩 추가했습니다. 훈련 도식은 토론의 제안을 재구성한 예시임을 본문과 캡션에 밝혔습니다.

## 2026-11-01 — AI 디스킬링 논쟁 요약, SRE 02편

- SRE 섹션에 「02 AI가 바꾸는 SRE의 일과 숙련」(`/sre/02-ai-deskilling-sres/`)을 더했습니다. GeekNews 토픽 [AI는 SRE를 대체하는 게 아니라 숙련도를 떨어뜨리고 있음](https://news.hada.io/topic?id=36299)(2026-10-31)의 원문인 SigNoz 뉴스레터 [AI Isn't Replacing SREs. It's Deskilling Them.](https://newsletter.signoz.io/p/ai-isnt-replacing-sres-its-deskilling)(2026-02-28)과 GeekNews 댓글, [Hacker News 스레드](https://news.ycombinator.com/item?id=50305693)(646점, 댓글 464개)를 함께 읽고, 원문의 주장(Bainbridge 1983의 자동화의 역설, 디스킬링·네버스킬링, 의도적 비효율)과 토론의 반론(항공 비유의 비용과 규제, Terraform·Docker가 이미 한 디스킬링, 이해의 깊이, 새 역량, SRE·DevOps 직무 비판)을 쟁점별로 묶었습니다. 댓글 작성자 닉네임은 싣지 않았습니다. SRE 색인의 찾기 목록과 요약 표에 링크를 더했습니다.
- 원문은 Substack API로, HN 스레드는 Algolia API로 받았고, GeekNews 페이지는 curl이 403이라 WebFetch로 본문·댓글을 문장 단위로 기록해 출처로 썼습니다. executor 초안(52KB)을 Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)가 제목·절 구성까지 전면 재작성했고, 결정적 대조와 sonnet 검증자의 출처 대조 지적 24건(귀속 오류 1건, 빠진 주장 복원, 출처에 없는 용어 풀이 삭제, 이 사이트의 해석 문장 삭제 등)을 보정 라운드 1회로 반영했습니다. 실행 기록은 `_workspace/structure-2026-11-01-sre-deskilling/`에 있습니다.

## 2026-11-01 — SRE 섹션 신설과 위키백과 요약 01편

- `content/engineering/sre/`를 새로 만들었습니다(공개 URL `/sre/`). 첫 글 「01 SRE가 신뢰성을 책임지는 방식」(`/sre/01-what-is-sre/`)은 영어 위키백과 [Site reliability engineering](https://en.wikipedia.org/wiki/Site_reliability_engineering) 항목(2026-10-04 판)을 요약한 글로, SRE가 DevOps의 구체적 구현이라는 위치와 운영팀 이름만 바꾼 사례, 책임 범위, 실천 4개와 원칙 8개, 팀 배치 모델 5종과 도구·하이브리드 구성, Google에서 시작된 역사와 2020년 설문, 더 읽을 자료를 담습니다. 항목에 없는 내용은 보태지 않았습니다. 설계·개발 색인과 첫 화면 주제 표, README 구조에 SRE를 더했습니다.
- executor 초안을 Astra(`gpt-6-astra`, xhigh, `--sandbox read-only`)가 제목·절 구성까지 전면 재작성했고, 결정적 대조(frontmatter·URL·수치·고유명사·책 7권·외부 링크 4개)와 sonnet 검증자의 원문 대조에서 나온 지적 10건(SLI·SLO 풀이 범위, Embedded 인원 표현, 용량 계획과 변경 관리 분리, Tools를 팀 모델 표에서 도구 문단으로 분리 등)을 보정 라운드 1회로 반영했습니다. 실행 기록은 `_workspace/structure-2026-11-01-sre/`에 있습니다.

## 2026-10-31 — Keycloak 로그인 화면 글과 테마 시안

- 홈랩 09편 `content/platform/homelab/09-keycloak-login-theme/`을 추가했습니다(공개 URL `/homelab/09-keycloak-login-theme/`). 개인 Gmail로 Google IdP를 붙인 방법, 이메일이 같은 기존 계정에만 연결하는 first broker flow, 로그인 화면 시안 53장, 실제로 적용한 HUD 다크 테마의 구조와 걸린 문제를 다룹니다. 홈랩 색인의 찾기 목록과 요약 표에 링크를 더했습니다.
- 시안 스크린샷 53장과 적용 화면 3장은 `assets/images/keycloak-theme/`에 있습니다. 헤드리스 Chromium으로 찍었고, 공개용으로 계정 이름과 서비스 주소를 바꿨습니다. 테마 파일 세 개(`theme.properties`, `login.ftl`, `template.ftl`)는 글 번들의 `makgol-hud/login/`에 원본 그대로 두고 본문에도 전문을 실었습니다.

## 2026-10-29 — 서브에이전트를 메인 루프로 접는 글 요약과 제안

- Anthropic의 [Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)(Diane Sarkis, 2026-10-22)를 요약한 AI 도구 06편을 추가했습니다. 공개 URL은 `/ai-tools/06-fold-subagents/`이며 AI 도구 색인에서 연결합니다. 서브에이전트를 남길 세 조건, 조직도를 닮은 멀티 에이전트 구성의 실패 양상, 점진적 공개를 쓰는 단일 루프, 평가로 하나씩 접는 절차와 Claude API 스킬 네 가지를 정리했습니다.
- 마지막 절은 원문이 아니라 이 사이트의 제안입니다. 역할별 서브에이전트 여럿 대신 큰 메인 에이전트 하나(Large Ultra 에이전트)를 관리 대상으로 삼고, 서브에이전트는 세 조건에 맞을 때만 남기자는 방향이며 측정 결과가 아니라는 점과 비용 영향을 확인하지 못했다는 점을 밝혔습니다.
- 오케스트레이터 구성과 단일 루프를 같은 배치로 비교하는 flow 도식 두 장을 새로 그렸습니다(spec-lint 오류 0). Claude 초안을 Astra(`gpt-6-astra`, xhigh, read-only)가 제목·절 구성까지 전면 재작성했고, 원문 대조에서 빠진 논지 네 곳을 보정 라운드로 채웠습니다. 실행 기록은 `_workspace/structure-2026-10-29-fold-subagents/`에 있습니다.

## 2026-10-27 — 하네스 엔지니어링 글 요약

- Lilian Weng의 [Harness Engineering for Self-Improvement](https://lilianweng.github.io/posts/2026-07-04-harness/)를 요약한 AI 도구 05편을 추가했습니다. 공개 URL은 `/ai-tools/05-harness-engineering/`이며 AI 도구 색인에서 연결합니다.
- 실행 결과가 다음 입력으로 이어지는 구조와 하네스 자체를 개선하는 과정을 flow 도식 두 장으로 그렸습니다. 연구별 개선 대상을 비교하고, 가중치를 고정한 실험과 공동 갱신의 초기 연구, 저자의 전망을 구분했습니다.
- 같은 날 WWE 구조 편집 지침에 따라 Astra(`gpt-6-astra`, high)가 본문을 전면 재작성했습니다. 코드 수정과 테스트에서 시작해 기억·컨텍스트, 하네스 개선, 평가의 한계로 설명을 이어 가고, 연구 비교표와 압축된 불릿을 문단으로 풀었습니다. 별도 문장·의미 검토를 거쳤고, 출처·도식·공개 URL과 기존 소제목 앵커 5개를 보존했습니다. 실행 기록은 `_workspace/structure-2026-10-27-harness-wwe/`에 있습니다.

## 2026-10-26 — 네트워크 L4·L7 스터디 자료를 요약본과 전체본으로 나누고 도식 8장 추가

- 저자가 "너무 길고 그림이 부족하다"고 해서 `content/platform/kubernetes/network-l4-l7/`을 branch bundle로 바꿨습니다. 공개 URL `/kubernetes/network-l4-l7/`에는 도식 중심 요약본(`_index.md`)을 두고, 기존 전체본은 `detail/index.md`(공개 URL `/kubernetes/network-l4-l7/detail/`, 제목 "네트워크 L4·L7 스터디의 근거와 세부 설명")로 옮겼습니다. 문단 산문은 전체본의 약 1/4, 표·근거 블록을 포함한 파일 전체는 약 38%입니다.
- 요약본 도식 8장: 새로 그린 전체 경로·백엔드 선택 시점 flow, kube-proxy 모드 일정·메시 P50 지연 lane, gRPC 쏠림 seq와, Cilium 비교 01편·3-1편에서 복사한 세 가지 배치·L4/L7 경계 flow, 503 세 조건 seq입니다. spec-lint·lane_smoke 오류 0.
- 요약본은 Astra(gpt-6-astra xhigh)가 전체본과 도식 목록을 받아 썼고, 근거 행·URL·relref·코드·shortcode가 전체본이나 도식 목록에서 왔는지 결정적으로 대조했습니다. 실행 기록은 `_workspace/structure-2026-10-26-k8s-net-diet/`에 있습니다.

## 2026-10-26 — 쿠버네티스 네트워크 L4·L7 30분 스터디 자료

- `content/platform/kubernetes/network-l4-l7/`을 새로 만들었습니다(공개 URL `/kubernetes/network-l4-l7/`). 파드 A의 `curl http://svc-b` 한 번을 따라가며 CNI·kube-proxy·Cilium eBPF의 L4 경로, 연결 단위 분산으로 풀리지 않는 문제, 사이드카·ambient의 L7 프록시와 그 비용, waypoint 503 장애, 프록시 배치 기준을 이어 설명합니다. 시간 배분 표, 데모 명령 표, 슬라이드로 옮길 기존 글의 도식 목록과 발표 전 점검 항목이 함께 들어 있습니다. Kubernetes 색인의 찾기 목록에 링크를 더했습니다.
- L4 쪽은 2026-10-26 조사(Kubernetes 1.37.1, Cilium 1.20.4, Istio 1.31.3, VPC CNI v1.23.2)를, L7 쪽은 저장소의 Istio·Cilium 글 8편을 근거로 삼았습니다. kube-proxy IPVS 모드 deprecated(1.35)와 nftables 기본값 전환 예정(1.40, KEP-5343), Cilium Kafka L7 정책 제거(1.20)를 반영했습니다. 기존 Cilium 비교 글의 버전 표기(1.20.3·1.31.2)는 한 단계 이전 판이라는 점을 근거 표에 적었습니다.
- executor 초안을 Astra(gpt-6-astra xhigh, read-only)가 제목·절 구성까지 다시 쓰고, 결정적 대조(FATAL 0)와 의미 검수 지적 6건·문장 12건을 보정 라운드로 반영했습니다. 실행 기록은 `_workspace/structure-2026-10-26-k8s-net-study/`에 있습니다.

## 2026-10-26 — 전체 문서 WWE 가독성 진단

- 게시글·색인·안내 문서 354개를 WWE로 진단하고 53개 문서의 문장을 다듬었습니다. 역할을 흐리는 비유, 어색한 주어·서술어 연결, 반복되는 문서 소개를 고쳤으며 제목·문단 구조·코드·표·링크·수치·직접 인용은 보존했습니다.
- [진단 보고서](docs/changes/2026-10-26-all-posts-wwe-review.md)와 [전체 문서별 결과](docs/changes/2026-10-26-all-posts-wwe-audit.csv)를 남겼습니다. Hugo 0.166.0 빌드, 내비게이션 검사, 도구 테스트 17개를 통과했습니다.

## 2026-10-26 — promkr 뉴스레터 2026년 소식 요약

- `content/external/promkr/`를 새로 만들었습니다. 섹션 색인(`_index.md`)과 `2026.md` 한 편으로, promkr Substack 뉴스레터 2026년 1~10월호 10편을 월별로 정리하고 열 달 동안 반복된 주제(AI·에이전트, Prometheus 호환 저장소, OpenTelemetry, 비용, 프로파일링·eBPF)를 묶었습니다. 항목 73개의 원문 링크는 모두 뉴스레터 본문에 있는 URL과 대조했습니다.
- 타사 테크블로그 색인의 찾기 목록에 링크를 더하고, 설명 문장이 외부 뉴스레터도 포함하도록 고쳤습니다.
- 같은 날 `2026.md`를 branch bundle `2026/`로 바꿔 호마다 문서 한 편(`01.md`~`10.md`, 공개 URL `/external/promkr/2026/01/`~`/10/`)으로 나눴습니다. `2026/_index.md`는 URL `/external/promkr/2026/`을 그대로 쓰고, 올해 흐름과 호별 찾기 목록만 남겼습니다.
- 2025년 1~12월호 12편도 같은 형식으로 `content/external/promkr/2025/`(색인과 `01.md`~`12.md`)에 더했습니다. 11월호와 12월호는 PromCon EU 2025 발표 정리본이라 발표 하나를 항목 하나로 셌습니다. 링크와 백분율 수치는 모두 뉴스레터 본문과 대조했습니다.
- 같은 날 호별 문서 22편(2025년 1월호~2026년 10월호)을 링크 한 줄 요약에서 원문 요약으로 바꿨습니다. 링크 192개의 원문을 curl·GitHub API·카카오 테크 API로 병렬 수집하고, Cloudflare에 막힌 5개는 Chrome으로 받았습니다. 받지 못한 2개(krusty.space, ericmustin Substack)는 그 사실을 밝히고 뉴스레터 소개만 남겼습니다. 집필은 호마다 Astra(gpt-6-astra high, read-only) 1콜이고, URL·front matter·절 수·숫자 토큰을 결정적으로 대조한 뒤(FATAL 0) 표본 3편 사실 대조에서 나온 경미한 지적 7건을 고쳤습니다. 실행 기록은 `_workspace/promkr-deep-2026-10-26/`에 있습니다.
- 이어서 나머지 19편도 sonnet verifier 6명이 원문과 절마다 대조했습니다. 지적 31건(사실 오류 5건 포함)을 최소 교체로 고쳤습니다. 2025년 9월호 ClickHouse 실험 절은 Astra 입력이 원문 앞 45,000자로 잘려 결과가 빠져 있었고, 전문 대조로 비교 결과와 실험 한계를 보충했습니다.
- 검수 제안 그대로 끼워 넣은 문장 31개는 Astra 보정 라운드(13개 호, 해당 문단만 수정 허용)로 앞뒤 흐름에 맞게 다시 다듬었습니다. 허용 밖 줄을 바꾼 1곳(2025년 1월호)은 원래대로 되돌렸습니다. 실행 기록은 `_workspace/promkr-deep-2026-10-26/corr/`에 있습니다.

## 2026-10-26 — ECS·EKS 타깃 발견 글을 요약본과 전체본으로 나눔

- `content/observability/metrics/prometheus-ecs-eks-service-discovery/`를 branch bundle로 바꿨습니다. 공개 URL `/monitoring/prometheus-ecs-eks-service-discovery/`에는 228줄 요약본(`_index.md`)을 두고, 기존 전체본은 `detail/index.md`(공개 URL `/monitoring/prometheus-ecs-eks-service-discovery/detail/`, 제목 "ECS·EKS Prometheus 타깃 발견의 근거와 설정 예시")로 옮겼습니다.
- 두 문서 모두 Cloud Map 없이 ECS API로 찾는 구성을 기본으로 쓰고, Cloud Map DNS는 맨 끝 부록에만 둡니다.
- 요약본은 Astra(gpt-6-astra, xhigh)가 전체본을 줄여 썼고, 근거 행·URL·코드·shortcode·숫자가 전체본에서 왔는지 결정적으로 대조한 뒤 의미 리뷰 13건을 반영했습니다. 실행 기록은 `_workspace/structure-2026-10-26-ecs-sd-diet/`에 있습니다.

## 2026-10-25 — ECS·EKS에서 Prometheus 타깃 자동 발견

- `content/observability/metrics/prometheus-ecs-eks-service-discovery/`를 새로 만들었습니다(공개 URL `/monitoring/prometheus-ecs-eks-service-discovery/`). EKS의 kubernetes_sd(API server watch)와 ECS의 발견 방법(네이티브 `aws_sd_configs` role ecs, Cloud Map DNS, ecs_observer, 사이드카), 수집기 배치 다섯 패턴, 다중 컨테이너 태스크의 라벨 설계, 조건별 선택 기준을 정리했습니다. 수치 타일, flow 도식 7장, seq 2장, lane 1장이 들어 있고, 메트릭 색인의 찾기 목록과 설명 목록에 링크를 더했습니다.
- 2026-10-25 조사 보고서 3편(EKS Kubernetes SD, ECS 발견 방법, ECS 아키텍처·운영)을 바탕으로 Claude가 초안을 쓰고 Astra가 전면 재작성한 뒤 원본과 대조해 보정하는 흐름입니다. 보고서끼리 어긋난 값(ecs_observer refresh_interval, 네이티브 ECS SD의 릴리스 날짜)은 소스 쪽을 따르거나 버전만 적었고, 비용 예시는 서울 리전 공개 단가로 계산한 추정입니다.
- 실행 기록은 `_workspace/structure-2026-10-25-ecs-sd/`에 있습니다.

## 2026-10-25 — 로그 저장소 비교 01~05·08과 Vector·ClickHouse 파이프라인 사실 갱신

- `content/observability/logs/comparison/01~05`(OpenSearch, Loki·Alloy, VictoriaLogs, ClickHouse, HyperDX·ClickStack)의 낡은 서술을 2026-10-22 조사 보고서의 "기존 평가 대비 변경점" 표대로 바로잡았습니다. 기존 문장은 살리고 틀린 문장만 바꿨습니다. 보고서가 1차 출처를 찾지 못한 수치(Loki 10–15배 저장 효율, ~100GB→30GB 압축, Cloudflare 96조 이벤트, VictoriaLogs 40~80배 압축)는 빼거나 벤더 문서 문구로 교체했고, 벤더 측정 수치에는 측정자와 조건을 붙였습니다.
- 바뀐 사실: AWS Optimized 엔진 GA(2026-07-01), OpenSearch 3.x 질의 성능, Loki v3.7.9와 4.0의 Kafka 의존·Helm 차트 이관·Logs Drilldown, VictoriaLogs 오브젝트 스토리지 PR의 2026-11 머지 예정과 Enterprise 기능 범위 정정, ClickHouse text index GA 버전(26.2)과 Uber 사례 원문 확인, Managed ClickStack의 MongoDB 불필요.
- 08-recommendation은 VictoriaLogs 오브젝트 스토리지 항목의 근거만 갱신했습니다(일 단위 파티션 offload 설계, PR #1155, 2026-11 머지 예정, 베팅 금지 결론 유지). 09-vector-clickhouse-pipeline은 Vector 0.60.0·Fluent Bit 5.1.5로 올리고, ClickHouse 벤치마크의 측정 조건과 text index 50TB 실험의 두 수치 출처를 분리했습니다. 변경 로그는 `_workspace/structure-2026-10-22-logstack/notes/update-0*.md`에 있습니다.

## 2026-10-22 — 로그 스택 통합 비교

- `content/observability/logs/10-log-stack-comparison/`을 새로 만들었습니다(공개 URL `/logging/10-log-stack-comparison/`). Fluent Bit·집계기·OpenSearch, Alloy·Loki, 수집기·VictoriaLogs, OTel Collector·ClickHouse·HyperDX 네 경로를 앱 로그와 Istio 액세스 로그 기준으로 데이터 모델·수집·검색·비용·운영 축에 놓고 조건별 선택 기준을 정리했습니다. 같은 배치의 flow 도식 4장이 들어 있고, 로그 색인의 찾기 목록과 문서 지도에 링크를 더했습니다.
- 2026-10-22 조사 보고서 5편(저장소 4곳과 수집기·Istio 교차 조사)을 바탕으로 Claude가 초안을 쓰고 Astra가 전면 재작성한 뒤 원본과 대조해 보정하는 흐름입니다. 벤치마크 수치에는 측정자와 조건을 붙였고, 비용 예시는 서울 리전 공개 단가와 벤더 압축비를 조합한 계산입니다.
- 실행 기록은 `_workspace/structure-2026-10-22-logstack/`에 있습니다.

## 2026-10-22 — 블록 스토리지 06·07·08, 다섯 편 글 구조 재작성

- 블록 스토리지에 06(Linux 호스트에서 NVMe/TCP를 FC SAN처럼 운영하기: 식별·자동 연결·CDC·멀티패스·타임아웃·인증·TLS·홈랩 타깃), 07(NVMe over FC·TCP·RDMA를 전송 자체만 놓고 비교, FC가 가장 안정적인가와 접근성 질문에 답함), 08(Kubernetes에서 NVMe-oF를 쓰는 길을 Mayastor를 중심으로, 공개 IOPS 측정 조건과 프로덕션 사례·상용 지원·대안 비교)을 더했습니다. 색인의 찾기 목록과 문서 지도에 세 편을 넣었습니다.
- 어제 올린 다섯 편(블록 04·05, GPU 01·02·03)은 저자 요청으로 Astra(gpt-6-astra, reasoning effort xhigh)에 `##` 절 구성까지 맡겨 다시 썼습니다. 05는 Windows Server 내용을 빼고 Kubernetes CSI를 앞세웠습니다. 추가 조사로 Longhorn V2 data engine GA(1.12.0, 2026-06-02)와 커널 기능 도입 버전(경로별 queue-depth sysfs 6.15, 업스트림 기준 6.18 LTS 필요)을 바로잡았습니다.
- 실행 기록은 `_workspace/structure-2026-10-21-002/`에 있습니다. codex exec는 `--sandbox read-only`로 띄워야 합니다. 샌드박스 없이 돌린 xhigh 호출 하나가 저장소 파일을 직접 고친 일이 있었습니다.

## 2026-10-21 — 데이터·스토리지에 GPU 클러스터 스토리지 추가, 블록 스토리지 04·05

- `content/data/gpu-storage/`를 새로 만들었습니다(공개 URL `/gpu-storage/`). 학습 로딩·체크포인트·모델 로딩·KV cache의 I/O 패턴(01), GPUDirect Storage 조건과 SuperPOD 요구치·병렬 파일시스템 비교(02), 클라우드 관리형·오브젝트 캐시·Kubernetes·MLPerf Storage v3.0 읽는 법(03) 세 편입니다. 데이터·스토리지 색인에 링크를 더했습니다.
- 블록 스토리지 시리즈에 04(2026년 엔터프라이즈 어레이의 호스트 전송 현황)와 05(vSphere·Linux·Windows·Kubernetes 지원, 클라우드 블록 볼륨의 기반 전송, 오프로드 하드웨어)를 추가했습니다. 기존 01~03·부록 URL은 그대로입니다.
- 다섯 편 모두 2026-10-21 조사 보고서를 바탕으로 Claude가 초안을 쓰고 Astra(gpt-6-astra, reasoning effort high)가 전면 재작성한 뒤, 원본과 대조해 지적된 곳만 한 번 더 보정했습니다. 실행 기록은 `_workspace/structure-2026-10-21-001/`에 있습니다.

## 2026-10-21 — 다섯 번째 대분류 "타사 테크블로그"

- 다른 회사 기술 블로그와 발표를 회사별로 모아 요약하는 `content/external/`을 만들었습니다. 사이드바 루트가 넷에서 다섯이 되어 `tools/check-content-navigation.py`의 `ROOT_SECTIONS`와 테스트의 루트 목록에 `/external/`을 더했습니다.
- 네이버: 관측성 아래 있던 VictoriaMetrics "원문별 정리" 4편을 `external/naver/d2-victoriametrics/`로 옮겼습니다. 공개 URL(`/monitoring/victoriametrics/by-source/…`)은 front matter `url`로 그대로이고, 경로 대응표 CSV의 `new_source` 5행만 새 위치로 바꿨습니다. VictoriaMetrics 색인의 "외부 발표·사례" 링크는 새 위치를 가리킵니다.
- 당근: SRE팀 클러스터 파트 자료를 중심으로 블로그 9편과 발표 24편을 한 편당 짧은 요약 한 장으로 정리했습니다. 클러스터 파트 판단은 채용 공고가 링크한 자료와 블로그 저자 소개, SRE 밋업 발표자료 페이지의 소속 표기를 따랐고, 다른 팀·파트의 Kubernetes·배포 관련 글과 발표도 함께 실었습니다. 발표는 행사별 폴더(`talks/sre-meetup-1`~`4`, `talks/builder-meetup-2026`)에 있습니다.
- 수집 범위는 2026-10-21에 확인한 당근 Medium 전체 글 목록(2015-06~2026-10, 223편)과 SRE 밋업 1~4회 발표 목록입니다. 발표 요약은 YouTube 자동 자막과 Notion에 공개된 슬라이드를 함께 읽었고, 둘이 어긋나면 슬라이드 값을 썼습니다. 자막에서만 들린 금액은 싣지 않았습니다. SRE 밋업 1회 PrivateLink 발표는 공개 영상과 슬라이드를 찾지 못해 빠졌습니다.
- 당근 요약은 Claude가 초안을 쓰고 Astra(gpt-6-astra, reasoning effort xhigh)가 전면 퇴고한 뒤, 원문 초안·자막·슬라이드와 대조해 필요한 곳만 한 번 더 보정했습니다.

## 2026-10-09 — SEO 감사 반영

2026-10-08 SEO 감사 중 이 저장소에 해당하는 항목을 반영했습니다. 수치는 빌드된 비-alias 252쪽 기준이며 변경 전은 베이스(acdd384) 빌드입니다.

- 메타 설명(`utils/page-description.html`): 섹션 설명을 `.Summary` 대신 본문에서 "이 분류에서 찾기" 목록과 "참고 자료:" 줄을 걷어낸 도입부로 만듭니다. 근거 배지 코드스팬은 지우고, 인라인 태그는 공백 없이 지워 `( `·` .` 잔재를 막으며, 160자를 넘으면 70자 이후 마지막 문장 끝에서 자릅니다. "이 분류에서 찾기"로 시작하는 설명 42 → 0, 배지 기호 포함 14 → 0, 공백 잔재 20 → 0, 말줄임표로 끝나는 설명 150 → 28, 중복 설명 0입니다. 노출 상위 노트 10편은 `description:`을 직접 적었습니다.
- 날짜: sitemap, JSON-LD, OG, itemprop microdata의 시각 표기를 모두 `+09:00`으로 맞췄습니다. `layouts/sitemap.xml`은 Hugo v0.166.0 내장 템플릿 사본에서 lastmod 한 줄과 `sitemap.disable` 페이지 제외 조건만 다르고(noindex인 `/apm/`이 sitemap에 들어가지 않습니다, 251쪽), `layouts/partials/schema.html`은 내장 microdata 템플릿 사본입니다. Hugo를 올릴 때 두 파일을 내장판과 다시 대조해야 합니다. `+00:00`은 sitemap 19건, HTML 날짜 메타 19건에서 0건이 되었습니다.
- lastmod 핀: 본문이 크게 바뀐 뒤에도 옛 날짜에 묶여 있던 49편을 실제 본문 수정일로 올렸습니다. sitemap의 `2026-08-24`는 140 → 115건입니다.
- 교차 링크: front matter `blog_posts`(title, url)가 있는 노트의 본문 첫 H1 바로 뒤에 "같은 주제를 다룬 makgol.com 게시글" 인용문을 냅니다(`layouts/partials/custom/blog-posts.html`, 문구는 `i18n/ko.yaml`의 `blogPostLead`). 7편에 게시글 8개를 연결했고, 308을 거치던 `/blog/istiod-cpu-throttling` 링크 2건은 `/blog/cpu-throttling`으로 바꿨습니다.
- 모바일: `.content`에 `word-break: keep-all`을 걸어 한글이 어절 중간에서 끊기지 않게 하고, 768px 미만에서 브레드크럼이 줄바꿈되게 했습니다. 표본 6쪽에서 가로 스크롤은 없었습니다.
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
