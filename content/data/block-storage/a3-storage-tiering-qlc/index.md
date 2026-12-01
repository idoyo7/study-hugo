---
title: "부록 · HDD와 TLC 사이에 왜 QLC가 끼어드는가 — TB당 대역폭으로 보는 스토리지 계층화"
linkTitle: "부록 C QLC 계층"
description: "HDD 용량이 커질수록 TB당 대역폭이 떨어져 HDD와 TLC 사이에 빈 구간이 생기는 이유, Meta가 2025년에 제안한 QLC 계층의 폼팩터·소프트웨어 구성과 스스로 밝힌 한계, 이후 Pure Storage 실적과 고용량 QLC 드라이브 흐름을 근거 등급과 함께 정리한다."
weight: 92
date: 2026-12-02
lastmod: 2026-12-02
url: "/storage/a3-storage-tiering-qlc/"
---

# 부록 · HDD와 TLC 사이에 왜 QLC가 끼어드는가 — TB당 대역폭으로 보는 스토리지 계층화

스토리지 계층화는 보통 TB당 가격으로 층을 나눕니다. 자주 읽는 데이터는 빠르고 비싼 SSD에, 잘 읽지 않는 데이터는 느리고 싼 HDD에 두고, 데이터가 식으면 아래 계층으로 내립니다. 2025년 3월 Meta 엔지니어링 블로그의 [A case for QLC SSDs in the data center](https://engineering.fb.com/2025/03/04/data-center-engineering/a-case-for-qlc-ssds-in-the-data-center/)는 이 공식의 전제가 흔들리고 있다고 봅니다. HDD 용량은 계속 커지는데 드라이브 한 대의 대역폭은 거의 그대로라, 싼 계층이 맡은 데이터를 제때 읽어내지 못하는 구간이 생긴다는 것입니다.

이 부록은 그 구간이 어떻게 생기는지, Meta가 QLC를 어떤 조건에서 그 구간에 넣으려 하는지, 이후 업계에서 무엇이 실제 숫자로 나왔는지를 차례로 봅니다. 기준 시점은 2026년 12월이고, 본편과 같은 근거 표기를 씁니다.

근거 표기 — `✓` 원문 직접 확인 · `Ⓥ` 벤더·저자 주장 · `Ⓑ` 벤치마크·데이터시트 수치 · `≈` 눈대중·역산 · `Σ` 여러 사실을 이은 종합 추론 · `?` 미확인. 각 절 끝의 '근거와 측정 조건'에 수치와 조건을 모았습니다. HDD를 NVMe로 붙이는 이야기는 [부록 A NVMe HDD]({{< relref "/data/block-storage/a1-nvme-hdd/index.md" >}})에 있습니다.

## 1. HDD는 커질수록 TB당 대역폭이 떨어진다 {#bw-per-tb}

<figure class="tier-chart" style="margin:1.5rem 0">
<svg viewBox="0 0 640 312" role="img" aria-label="HDD 용량별 TB당 순차 대역폭 어림셈: 8TB 31, 16TB 16, 24TB 12, 32TB 9 MB/s/TB" style="width:100%;max-width:640px;height:auto;display:block;margin:0 auto" font-size="12" fill="currentColor">
<text x="64" y="18" font-size="14" font-weight="600">HDD 용량별 TB당 순차 대역폭 (어림셈)</text>
<rect x="296.6" y="68" width="77.5" height="186" fill="#f97316" opacity="0.12"/>
<line x1="296.6" x2="296.6" y1="68" y2="254" stroke="#f97316" stroke-dasharray="4 3"/>
<line x1="374.1" x2="374.1" y1="68" y2="254" stroke="#f97316" stroke-dasharray="4 3"/>
<text x="335.4" y="62" text-anchor="middle" fill="#f97316" font-size="11">15~20MB/s/TB 배치 워크로드</text>
<line x1="219.1" x2="219.1" y1="50" y2="254" stroke="#f97316" stroke-dasharray="4 3" stroke-width="1.5"/>
<text x="219.1" y="44" text-anchor="middle" fill="#f97316" font-size="11">~10MB/s/TB 워크로드</text>
<text x="54" y="90" text-anchor="end" dominant-baseline="central">8TB</text>
<rect x="64" y="76" width="480.5" height="28" rx="3" fill="#3b82f6" opacity="0.85"/>
<text x="550.5" y="90" dominant-baseline="central" font-weight="600">31</text>
<text x="54" y="136" text-anchor="end" dominant-baseline="central">16TB</text>
<rect x="64" y="122" width="248" height="28" rx="3" fill="#3b82f6" opacity="0.85"/>
<text x="318" y="136" dominant-baseline="central" font-weight="600">16</text>
<text x="54" y="182" text-anchor="end" dominant-baseline="central">24TB</text>
<rect x="64" y="168" width="186" height="28" rx="3" fill="#3b82f6" opacity="0.85"/>
<text x="256" y="182" dominant-baseline="central" font-weight="600">12</text>
<text x="54" y="228" text-anchor="end" dominant-baseline="central">32TB</text>
<rect x="64" y="214" width="139.5" height="28" rx="3" fill="#3b82f6" opacity="0.85"/>
<text x="209.5" y="228" dominant-baseline="central" font-weight="600">9</text>
<line x1="64" x2="606.5" y1="254" y2="254" stroke="currentColor" opacity="0.5"/>
<g opacity="0.75" text-anchor="middle"><text x="64" y="270">0</text><text x="141.5" y="270">5</text><text x="219.1" y="270">10</text><text x="296.6" y="270">15</text><text x="374.1" y="270">20</text><text x="451.5" y="270">25</text><text x="529" y="270">30</text><text x="606.5" y="270">35</text></g>
<text x="606.5" y="290" text-anchor="end" opacity="0.75">MB/s/TB</text>
</svg>
<figcaption style="margin-top:.5rem;font-size:.875rem;opacity:.75;text-align:center">드라이브 한 대의 순차 대역폭은 약 250~300MB/s에서 거의 움직이지 않아, TB당 대역폭은 용량에 반비례해 떨어집니다. 데이터시트 범위로 잡은 어림셈이며 ≈, 랜덤 I/O가 섞이면 더 낮아집니다.</figcaption>
</figure>

HDD 용량은 10TB대에서 20TB대 후반까지 올라왔고, HAMR 기술로 30TB 이상도 나왔습니다. 반면 회전 속도는 7200rpm 그대로이고, 헤드 하나가 내는 순차 대역폭도 데이터시트 기준 250~300MB/s 범위에 머뭅니다. 용량을 대역폭으로 나누면 8TB에서 TB당 약 31MB/s였던 값이 32TB에서는 약 9MB/s로 떨어집니다. 이 값은 순차 읽기 기준이고, 랜덤 I/O가 섞이면 탐색과 회전 대기 시간 때문에 훨씬 낮아집니다.

Meta 글은 이 비율을 BW/TB(TB당 대역폭)라고 부르고, 계층을 고를 때의 핵심 지표로 씁니다. 어떤 워크로드가 데이터 1TB당 초당 10MB를 읽어야 한다면 16TB 드라이브는 꽉 채워도 대역폭이 남지만, 32TB 드라이브는 다 채우는 순간 대역폭이 모자랍니다. 그러면 운영자는 디스크를 더 사서 용량 일부만 쓰거나, 그 데이터를 TLC로 올려야 합니다. Meta는 앞쪽을 "bytes get stranded on HDDs"라고 표현했습니다. 어느 쪽을 고르든 TB당 비용이 늘어납니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| HDD 용량이 커져도 I/O 성능은 따라오지 않아 BW/TB가 떨어진다 | 정성 서술. 그래프는 이미지라 수치를 읽지 못함 | Meta Engineering, 2025-03-04 | `✓` |
| 대역폭을 맞추려고 HDD를 덜 채우거나 TLC로 올린다 | "bytes get stranded on HDDs" | Meta Engineering, 2025-03-04 | `✓` |
| 니어라인 HDD 순차 대역폭은 약 250~300MB/s | 8~32TB급 7200rpm 니어라인 데이터시트의 대략적 범위. 특정 모델 값이 아님 | 제조사 데이터시트 범위 | `≈` |
| 용량별 TB당 순차 대역폭 | 8TB/250MB/s ≈ 31, 16TB/260 ≈ 16, 24TB/280 ≈ 12, 32TB/280 ≈ 9MB/s/TB | 위 범위를 용량으로 나눈 역산 | `≈` |
| 랜덤 I/O가 섞이면 실효 대역폭이 더 낮다 | 탐색·회전 대기 시간 때문. 수치 미산정 | [부록 A]({{< relref "/data/block-storage/a1-nvme-hdd/index.md" >}})의 기구 시간 추정과 같은 원리 | `Σ` |

{{% /details %}}

## 2. HDD와 TLC 사이의 빈 구간 {#gap}

Meta는 이 빈 구간에 들어가는 워크로드를 두 가지로 짚었습니다. 하나는 TB당 약 10MB/s를 요구하는 워크로드로, 예전에는 16~20TB HDD가 맡던 자리입니다. 다른 하나는 TB당 15~20MB/s 범위의 대형 배치 I/O로, 지금은 TLC가 맡고 있습니다. 둘 다 최신 HDD로는 대역폭이 모자라고, TLC에 두기에는 TB당 비용이 높습니다.

두 워크로드는 읽기 대역폭은 크지만 쓰기는 드물고 양도 적습니다. Meta가 QLC를 이 구간의 후보로 꼽은 이유가 여기에 있습니다. QLC는 셀 하나에 4비트를 담아 TLC보다 밀도가 높고 싸지만, 쓰기가 느리고 쓰기 수명이 짧습니다. 약점이 쓰기 쪽에 몰려 있으니 쓰기를 거의 하지 않는 워크로드에서는 그 약점이 덜 드러납니다. Meta는 QLC의 읽기 처리량이 쓰기의 4배 이상까지 나온다고 적었고, NAND 전력 대부분이 쓰기에서 나오므로 읽기 위주로 쓰면 전력도 덜 든다고 봤습니다.

{{< flow src="_flow/2-계층-배치.json" />}}

QLC 자체는 2009년부터 있었습니다. Meta 글에 따르면 그동안은 32TB 미만 용량에 머물렀고, 비싼 가격과 낮은 쓰기 수명 때문에 TLC보다 매력이 없었습니다. 지금은 2Tb QLC 다이와 32단 다이 스택이 주류가 되면서 밀도가 올라왔고, Meta는 QLC SSD 밀도가 단기·장기 모두 TLC를 앞설 것으로 봤습니다. 이렇게 보면 계층을 가르는 질문이 "이 데이터를 얼마나 자주 쓰는가"에서 "이 데이터가 TB당 얼마의 대역폭을 요구하는가"로 옮겨 갑니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| 약 10MB/s/TB 워크로드 — 예전 16~20TB HDD의 자리 | Meta 워크로드 분류 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| 15~20MB/s/TB 대형 배치 I/O — 현재 TLC 사용 | Meta 워크로드 분류 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| QLC 읽기 처리량은 쓰기의 4배 이상 | 조건 미기재 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| NAND 전력 대부분은 쓰기에서 나온다 | 정성 서술, 수치 없음 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| QLC는 2009년부터 존재, 32TB 미만 용량에 머물렀다 | 가격과 쓰기 수명 때문에 채택이 더뎠다는 서술 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| 2Tb QLC 다이·32단 다이 스택이 주류가 되고 있다 | Meta는 QLC 밀도가 TLC를 앞설 것으로 전망 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| 계층 기준이 접근 빈도에서 BW/TB로 옮겨 간다 | 위 사실들을 이은 해석 | 이 글 | `Σ` |

{{% /details %}}

## 3. Meta의 QLC 구성 {#meta-qlc}

| 항목 | 선택 | 이유·조건 | 근거 |
|---|---|---|---|
| 폼팩터 | U.2-15mm | E1.S는 드라이브당 NAND 패키지 수가 제한됨. U.2로 드라이브당 512TB까지 가능 | `Ⓥ` |
| E3 | 채택 안 함 | 현재는 U.2보다 나은 점이 없다는 판단 | `Ⓥ` |
| 서버 밀도 | TLC 최고 밀도 서버의 6배 | 목표치 | `Ⓥ` |
| 드라이브 | Pure Storage DirectFlash Module(DFM) + 표준 NVMe QLC | DFM은 같은 NAND 패키지로 600TB까지. 슬롯은 DFM과 U.2를 함께 받음 | `Ⓥ` |
| 소프트웨어(DFM) | io_uring 위 ublk + userspace FTL | 일반 블록 장치로 노출, zero copy로 복사 제거 | `Ⓥ` |
| 소프트웨어(표준 NVMe) | io_uring으로 NVMe 블록 장치 직접 사용 | — | `Ⓥ` |

밀도가 이 계층의 존재 이유라 폼팩터부터 바뀝니다. Meta는 TLC 배포에서 잘 써온 E1.S를 내려놓고 U.2-15mm를 골랐습니다. E1.S는 크기가 작아 드라이브 하나에 넣을 수 있는 NAND 패키지 수가 제한되기 때문입니다. 드라이브는 Pure Storage의 DirectFlash Module과 다른 NAND 벤더의 표준 NVMe QLC SSD를 함께 씁니다. DFM은 일반 SSD가 드라이브 안 컨트롤러에서 돌리는 {{< term tip="Flash Translation Layer. 논리 블록 주소를 실제 NAND 위치로 매핑하고 가비지 컬렉션·웨어 레벨링을 맡는 계층입니다.">}}FTL{{< /term >}}을 호스트 소프트웨어로 꺼낸 모듈입니다.

DFM 쪽 소프트웨어는 io_uring 위에서 도는 ublk(Linux userspace block device)로 스토리지를 일반 블록 장치처럼 내보내고, 뒤에서 Pure의 userspace FTL과 통신합니다. 표준 NVMe QLC는 io_uring으로 NVMe 블록 장치를 직접 다룹니다. 글 작성자에 io_uring을 만든 Jens Axboe가 들어 있습니다.

매체만 바꿔서 되는 일은 아니라고 Meta는 적었습니다. QLC는 읽기와 쓰기 속도 차이가 커서 쓰기가 잠깐 몰리면 그 뒤에 읽기가 줄을 섭니다. 읽기 위주 계층에서 읽기가 막히지 않도록 rate controller와 I/O 스케줄러를 직접 만들어 조정해야 한다고 했습니다. 서버 한 대가 내야 하는 처리량도 Meta가 지금까지 다뤄본 어떤 서버보다 커서, 더 좋은 CPU·메모리·네트워크가 필요하고 코어와 소켓 단위로 데이터와 연산을 배치해야 한다고 봤습니다.

한계도 스스로 밝혔습니다. QLC는 TLC보다 싸지만 아직 넓게 깔 만큼 싸지는 않고, 공급사들이 생산을 늘리면 가격이 내려오리라는 기대를 걸어 둔 상태였습니다. 전력 이점은 "material"하다고 했지만 수치는 내지 않았습니다. 내구성(DWPD·TBW), IOPS, 지연 시간의 절대값도 본문에 없습니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| E1.S는 드라이브당 NAND 패키지 수가 제한된다 | TLC 배포에는 적합했다는 서술과 함께 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| U.2-15mm로 드라이브당 512TB 가능 | 잠재 용량, 출하 제품 아님 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| DFM은 같은 NAND 패키지로 600TB까지 | Pure 제품 기준 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| QLC 서버 밀도는 가장 조밀한 TLC 서버의 6배 | 목표치 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| DFM 스택: io_uring 위 ublk, userspace FTL, zero copy | 구성 서술 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| 읽기가 쓰기 뒤에 직렬화되지 않도록 rate controller·I/O 스케줄러 필요 | 구현 상세 없음 | Meta Engineering, 2025-03-04 | `Ⓥ` |
| QLC는 아직 넓게 배포할 만큼 가격 경쟁력이 없다 | 2025-03 시점 | Meta Engineering, 2025-03-04 | `✓` |
| 내구성·IOPS·지연·전력 절대값 | 본문에 없음 | Meta Engineering, 2025-03-04 | `?` |

{{% /details %}}

## 4. 제안 이후에 나온 숫자 {#after}

2025년 8월 Pure Storage의 FY26 2분기 실적에서 Meta 건이 매출로 잡히기 시작했습니다. Meta가 하드웨어를 직접 조달하고 Pure는 DirectFlash 기술 라이선스 매출을 받는 구조입니다. Pure는 FY26 말까지 Meta에 DirectFlash 1~2EB를 배포할 것으로 봤습니다. 이후 Pure는 Everpure로 이름을 바꿨고, 이름이 공개되지 않은 "top-five hyperscaler"와 두 번째 계약을 따냈습니다.

같은 달 FMS(Future of Memory and Storage) 2025에서는 Meta 엔지니어들의 후속 발표가 있었습니다. 블로그 제1저자 Sumit Gupta가 QLC 중간 계층의 전력·비용·성능 균형을, Ross Stenfort가 QLC 계층과 OCP NVMe SSD 사양, E2(SFF-TA-1042) 폼팩터를 다뤘습니다. 두 발표 자료는 이 글에서 직접 열어보지 못해 주제만 적습니다.

드라이브 쪽에서는 Solidigm D5-P5336(122TB), Kioxia LC9(122TB, 이후 245TB 모델 추가)가 나왔고, Sandisk가 256TB UltraQLC, SK하이닉스가 245TB E3.L을 공개했습니다. 245TB급 상당수는 2026년 출하를 목표로 한 계획 단계라, 발표일을 출시일로 읽으면 안 됩니다. AI 클라우드 쪽에서는 CoreWeave가 Solidigm SSD 물량을 미리 확보하는 등, 고용량 NAND를 제때 받는 일 자체가 운영 과제가 되고 있습니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| Pure FY26 Q2 실적에 Meta 건 매출 인식 시작 | 2025-08. 라이선스(로열티) 구조 | Blocks & Files 2025-08-29 (검색 요약만 확인) | `Ⓥ` |
| FY26 말까지 Meta에 DirectFlash 1~2EB 배포 전망 | 회사 가이던스 | Blocks & Files, Barron's (검색 요약만 확인) | `Ⓥ` |
| Everpure로 개명, top-five hyperscaler 두 번째 계약 | 고객명 비공개 | DCD (검색 요약만 확인) | `Ⓥ` |
| FMS 2025 Meta 발표 2건 | Gupta(QLCP-201-1), Stenfort(DCTR-102-1) | FMS 2025 proceedings. PDF는 열지 못함 | `?` |
| 122TB급 QLC 출하, 245TB급 발표 | Solidigm D5-P5336, Kioxia LC9, Sandisk UltraQLC 256TB, SK하이닉스 245TB E3.L | TechRadar 외 기사 (검색 요약만 확인) | `Ⓥ` |
| 245TB급 상당수는 2026 출하 계획 | 제조사 발표 | TechRadar 외 기사 | `Ⓥ` |
| CoreWeave의 Solidigm 물량 확보 | — | StorageReview (검색 요약만 확인) | `Ⓥ` |

{{% /details %}}

## 5. 계층을 고를 때 가져갈 것 {#takeaways}

Meta 규모의 이야기라 일반 환경에 그대로 옮기기는 어렵고, The Register도 Meta의 워크로드가 일반 기업과 다르다는 점을 짚었습니다. 그래도 판단 순서는 가져올 만합니다. 데이터를 한 계층 아래로 내릴 때 용량만 보면, 내린 뒤 대역폭이 모자라 디스크를 반만 채워 쓰는 일이 생깁니다. 그래서 TB당 대역폭 요구를 먼저 잽니다. QLC처럼 읽기와 쓰기 성능 차이가 큰 매체라면 워크로드의 읽기·쓰기 비율이 매체 선택의 첫 질문이 됩니다. 계층 사이 이동 비용도 계층의 일부입니다. S3 티어링처럼 옮기는 것까지는 쉬워도 읽기 지연과 요청 비용이 새로 생깁니다.

QLC가 이 구간을 얼마나 채울지는 결국 가격이 정할 것으로 보입니다. 다음에 볼 숫자는 Pure의 FY26 하반기 실적에 찍히는 실제 배포량입니다.

| 항목 | 상태 |
|---|---|
| FMS 2025 Gupta·Stenfort 발표 자료 본문 | PDF 접근 시간 초과로 열지 못함 |
| Pure FY26 Q3·Q4 실제 배포 EB | 이 글 작성 시점에 확인하지 못함 |
| OCP Global Summit 2025의 Meta QLC 세션 | 찾지 못함 |
| QLC 계층의 DWPD·IOPS·전력 실측 | 공개 수치를 찾지 못함 |
| HDD 데이터시트 개별 모델 값 | 범위 어림셈만 사용, 모델별 대조 안 함 |

## 참고 자료

- [A case for QLC SSDs in the data center](https://engineering.fb.com/2025/03/04/data-center-engineering/a-case-for-qlc-ssds-in-the-data-center/) — Meta Engineering(Sumit Gupta, Jens Axboe 외), 2025-03-04. 본문 직접 확인
- [Pure Storage hammers revenue guidance as Meta deal boosts bottom line outlook](https://www.blocksandfiles.com/ai-ml/2025/08/29/pure-storage-hammers-revenue-guidance-as-meta-deal-boosts-bottom-line-outlook/1610155) — Blocks & Files, 2025-08-29
- [Meta's positive assessment of Pure Storage's flash mettle](https://blocksandfiles.com/2025/04/07/metas-positive-assessment-of-pure-storages-flash-mettle/) — Blocks & Files, 2025-04-07
- [Everpure secures contract from top five hyperscaler](https://www.datacenterdynamics.com/en/news/everpure-secures-contract-from-top-five-hyperscaler-for-its-flash-storage-offering/) — DCD
- [QLC storage: Balancing power, cost and performance](https://files.futurememorystorage.com/proceedings/2025/20250806_QLCP-201-1_Gupta.pdf) — Sumit Gupta(Meta), FMS 2025. 열지 못함
- [Storage Industry Update](https://files.futurememorystorage.com/proceedings/2025/20250805_DCTR-102-1_Stenfort_.pdf) — Ross Stenfort(Meta), FMS 2025. 열지 못함
- [245TB PCIe Gen5 SSD 경쟁 기사](https://www.techradar.com/pro/samsung-archrival-showcases-245tb-pcie-gen5-ssd-joining-kioxia-huawei-and-sandisk-with-solidigm-samsung-and-micron-expected-to-launch-similar-products-in-2026) — TechRadar
- [CoreWeave locks in Solidigm SSD supply](https://www.storagereview.com/news/coreweave-locks-in-solidigm-ssd-supply-as-flash-allocation-becomes-an-ai-cloud-problem?type=AI) — StorageReview
- [Quad goals: Meta proposes QLC SSDs as a new storage tier in datacenters](https://www.theregister.com/2025/03/07/meta_proposes_qlc_ssds_as/) — The Register, 2025-03-07
- [Meta makes the case for QLC SSDs in the data center](https://www.storagereview.com/news/meta-makes-the-case-for-qlc-ssds-in-the-data-center-are-enterprises-finally-ready) — StorageReview
- [Advancing flash storage at Meta](https://atscaleconference.com/videos/advancing-flash-storage-meta/) — @Scale
