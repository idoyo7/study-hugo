---
title: "부록 · Meta 스토리지에서 데이터는 어느 계층을 지나는가 — Tectonic, Shift, 리전 캐시와 QLC의 자리"
linkTitle: "부록 D Meta 스토리지 흐름"
description: "Meta가 공개한 세 자료(Tectonic FAST '21, Tectonic-Shift ATC '23, 2026년 AI 스토리지 설계 글)를 이어 HDD 원본에서 GPU까지 데이터가 지나는 계층과 공개된 규모를 정리하고, 2025년 QLC 제안이 그 안의 어디에 들어갈 수 있는지와 공개되지 않은 수치를 근거 등급과 함께 구분한다."
weight: 93
date: 2026-12-02
lastmod: 2026-12-02
url: "/storage/a4-meta-storage-flow/"
---

# 부록 · Meta 스토리지에서 데이터는 어느 계층을 지나는가 — Tectonic, Shift, 리전 캐시와 QLC의 자리

[부록 C]({{< relref "/data/block-storage/a3-storage-tiering-qlc/index.md" >}})는 Meta의 2025년 QLC 제안을 TB당 대역폭으로 읽었습니다. 그 글에는 QLC가 들어갈 스토리지 시스템의 이름도, 계층마다 얼마나 담는지도 나오지 않습니다. 이 부록은 Meta가 따로 공개한 세 자료를 이어 그 빈칸을 가능한 만큼 채웁니다. 2021년 Tectonic 논문은 HDD 원본 계층을, 2023년 Tectonic-Shift 논문은 그 앞에 붙은 flash 계층을, 2026년 AI 스토리지 설계 글은 리전 flash에서 GPU 메모리까지 이어지는 캐시 계층을 다룹니다.

세 자료를 이어 붙여도 계층별 용량(HDD 몇 EB, flash 몇 PB)은 나오지 않습니다. 공개된 것은 대표 클러스터 하나의 크기, 분석용 가정치, 정규화한 전력 배수, 캐시 적중률 정도입니다. 그래서 이 부록의 도식은 데이터가 지나는 경로를 그리고, 규모는 공개된 단위만 붙입니다. 공개되지 않은 칸은 `?`로 남겼습니다.

근거 표기 — `✓` 원문 직접 확인 · `Ⓥ` 벤더·저자 주장 · `Ⓑ` 벤치마크·데이터시트 수치 · `≈` 눈대중·역산 · `Σ` 여러 사실을 이은 종합 추론 · `?` 미확인. 이 부록의 `✓`는 논문 PDF에서 뽑은 텍스트와 블로그 본문을 대조한 결과입니다. 그림 안의 축 값은 읽지 못했습니다.

## 1. 원본 계층 — 데이터센터 하나를 Tectonic 클러스터 하나로 {#tectonic}

{{< flow src="_flow/1-tectonic-경로.json" />}}

Tectonic은 데이터센터 단위의 분산 파일시스템입니다. 그 전까지 Meta는 hot blob을 Haystack에, warm blob을 f4에, 분석 데이터를 HDFS에 나눠 담았고, HDFS는 데이터센터마다 수십 개 클러스터가 필요했습니다. Tectonic은 이 셋을 클러스터 하나로 합치고, 클러스터 하나가 약 10개 테넌트를 함께 받습니다.

구조는 세 부분입니다. Chunk Store는 스토리지 노드의 로컬 XFS 파일로 청크를 담고, Metadata Store는 Name·File·Block 세 계층을 ZippyDB(샤딩된 키-값 저장소)에 둡니다. 복제와 Reed-Solomon 인코딩은 Client Library가 직접 맡아 스토리지 노드에 바로 씁니다. 스토리지 노드 한 대에는 청크용 HDD 36개와 1TB SSD가 하나 들어가는데, SSD는 XFS 메타데이터와 hot 청크 캐시에만 씁니다. 데이터 청크를 flash에 두는 계층은 이 논문에 없습니다.

Tectonic은 hot과 warm을 물리 계층으로 나누지 않고 블록마다 내구성 방식을 고르게 합니다. blob은 처음에 복제로 쓰다가 블록이 봉인되면 RS(10,4)로 다시 인코딩합니다. 웨어하우스는 장기 데이터를 RS(9,6)으로, map-reduce shuffle처럼 짧게 사는 데이터는 RS(3,3)으로 씁니다. 같은 클러스터에서 blob의 남는 디스크 시간이 웨어하우스의 피크를 받아 주므로, 웨어하우스만 따로 두면 필요했던 약 17%의 추가 디스크가 빠집니다. blob의 실효 복제 계수도 Haystack의 5.3배에서 약 2.8배로 내려갔습니다.

| 항목 | 값 | 근거 |
|---|---|---|
| 대표 프로덕션 클러스터 용량 | 1590PB | `✓` |
| 사용 중인 저장 공간 | 1250PB (본문은 당시 용량의 "~70%"로 서술, 표 값으로 나누면 약 79%) | `✓` |
| 파일·블록 수 | 107억 개·150억 개 | `✓` |
| 스토리지 노드 | 4208대, 노드당 HDD 36개 + SSD 1TB | `✓` |
| HDD 수 | 약 15만 1천 개 (4208 × 36) | `≈` |
| 테넌트 | blob 스토리지 약 49%, 웨어하우스 약 51% | `✓` |

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| Tectonic 클러스터는 데이터센터 단위 | "datacenter-local" | Tectonic, FAST '21 §3 | `✓` |
| Haystack·f4·HDFS를 대체 | HDFS는 "tens of HDFS clusters per datacenter" | Tectonic §2 | `✓` |
| 클러스터당 약 10개 테넌트 | "around ten tenants" | Tectonic §3 | `✓` |
| 노드당 HDD 36개, SSD 1TB | SSD는 XFS 메타데이터와 hot 청크 캐시 | Tectonic §3.2 | `✓` |
| 블록별 내구성 선택 | blob: 복제 → 봉인 후 RS(10,4). 웨어하우스: RS(9,6), 단기 데이터 RS(3,3) | Tectonic §5·§6.2 | `✓` |
| 웨어하우스 단독 시 추가 디스크 | 약 17% | Tectonic §6 | `✓` |
| blob 실효 복제 계수 | Haystack 5.3배(여분 포함) → Tectonic 약 2.8배 | Tectonic §2.1 | `✓` |
| 대표 클러스터 통계 | 용량 1590PB, 사용 1250PB, 파일 10.7B, 블록 15B, 노드 4208 | Tectonic Table 2 | `✓` |
| 사용률 표기 불일치 | 본문 "~70%", 표 값 1250/1590 ≈ 79% | Tectonic §6 | `✓` |
| HDD 총수 | 4208 × 36 ≈ 151,488 | 표 값을 곱한 역산 | `≈` |
| flash 데이터 계층 | 언급 없음. SSD는 캐시·메타데이터 용도만 | Tectonic 전문 | `✓` |

{{% /details %}}

## 2. 학습 읽기가 HDD를 넘어서다 — Tectonic-Shift {#shift}

Tectonic은 용량을 싸게 담는 데는 맞았지만, ML 학습이 늘면서 읽기 대역폭이 모자라기 시작했습니다. Tectonic-Shift 논문에 따르면 학습 클러스터 하나는 EB 단위 데이터를 담으면서 초당 수십 TB를 읽어 내야 합니다. 데이터셋을 담는 데 필요한 용량보다 한 자릿수 큰 용량을 HDD로 깔아야 학습 IO를 맞출 수 있었고, IO 수요는 저장 수요보다 2배 빠르게 늘고 있었습니다.

논문은 100PB를 담고 초당 10TB를 읽는 경우를 가정해 세 구성의 전력을 비교했습니다. TB당 100MB/s를 요구하는 셈으로, 부록 C의 Meta QLC 글이 다룬 10~20MB/s/TB 구간보다 한참 위입니다. HDD만으로 맞추면 저장에 필요한 것보다 9.92배 많은 용량, RS(9,6) 기준 디스크 1.6EB를 깔아야 합니다. flash만으로 맞추면 IO 쪽 전력은 줄지만 저장 쪽 전력이 6.53배로 뜁니다. 용량은 HDD로, IO는 flash로 나누면 2.69배까지 내려갑니다.

| 구성 (HDD 저장 전용 = 1.00) | 저장만 | IO만 | 저장 + IO |
|---|---|---|---|
| HDD 클러스터 | 1.00 | 9.92 | 9.92 |
| flash 클러스터 | 6.53 | 1.88 | 6.53 |
| HDD + flash | 1.00 | 1.88 | 2.69 |

{{< flow src="_flow/2-shift-읽기.json" />}}

Shift는 이 결론을 운영에 옮긴 flash 계층입니다. HDD Tectonic 클러스터마다 앞에 투명하게 붙고, 응용은 코드를 바꾸지 않습니다. Shift 노드는 CacheLib로 DRAM과 flash를 관리하는 읽기 전용 캐시이고, 쓰기 API가 없어 읽기 miss일 때만 채워집니다. 무엇을 flash에 올릴지는 두 단계에서 정합니다. Client Library는 ML이 아닌 트래픽과, 담는 데 필요한 HDD만으로 IO를 감당할 수 있는 테이블을 걸러 냅니다. Shift 노드는 최근 6시간 요청 이력과 학습 데이터셋 명세를 보고, 앞으로 여러 잡이 읽을 파티션의 우선순위를 높입니다. flash 쓰기량은 PID 루프가 내구 한계 아래로 묶습니다.

이 정책은 같은 조건의 LRU flash 캐시보다 IO를 1.51~3.28배 더 흡수했고, PB급 운영 클러스터에서 HDD만 쓸 때보다 전력을 29% 줄였습니다. Shift는 2022년 초부터 운영 중입니다. flash 노드 한 대의 용량은 O(10TB)로 적혀 있지만, 운영 클러스터의 flash와 HDD 용량 비율은 공개되지 않았습니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| 학습 클러스터의 저장·읽기 요구 | EB 단위 저장, 초당 수십 TB 읽기 | Tectonic-Shift, ATC '23 p.433 | `✓` |
| IO를 맞추려면 한 자릿수 큰 HDD 용량 필요 | "an order of magnitude more storage capacity" | Tectonic-Shift p.434 | `✓` |
| IO 수요 증가 속도 | 저장 수요보다 2배 빠름 | Tectonic-Shift p.435 | `✓` |
| 전력 비교 가정 | 100PB, 10TB/s. 자사 HDD·flash 서버 사양으로 계산, HDD 저장 전용으로 정규화 | Tectonic-Shift Table 1 | `✓` |
| TB당 요구 대역폭 | 10TB/s ÷ 100PB = 100MB/s/TB | Table 1 가정의 역산 | `≈` |
| HDD만으로 맞출 때 | 저장 필요량의 9.92배, RS(9,6) 기준 디스크 1.6EB | Tectonic-Shift p.435 | `✓` |
| 세 구성의 정규화 전력 | 위 표. HDD+flash의 IO만 열은 flash만으로 IO를 맞춘 값 | Tectonic-Shift Table 1 | `✓` |
| Shift 구조 | HDD 클러스터 앞의 투명한 flash 계층, CacheLib 읽기 전용 캐시, put API 없음, 256KB 세그먼트 | Tectonic-Shift p.437–439 | `✓` |
| 적격성·admission | 비 ML 트래픽 제외, HDD로 IO가 충분한 테이블 제외. 요청 이력 6시간 + 데이터셋 명세로 우선순위 | Tectonic-Shift p.439–440 | `✓` |
| flash 쓰기 제한 | PID 루프로 admit+reinsert 쓰기율을 내구 한계 아래로 | Tectonic-Shift p.440 | `✓` |
| IO 흡수 | LRU flash 캐시 대비 1.51~3.28배 | Tectonic-Shift p.433, p.442 | `✓` |
| 전력 절감 | HDD만 쓸 때 대비 29%, PB급 운영 클러스터 | Tectonic-Shift p.441–443 | `✓` |
| 운영 시작 | Tectonic 2015년, Shift 2022년 초 | Tectonic-Shift p.441–443 | `✓` |
| flash 노드 용량 | O(10TB) | Tectonic-Shift p.436 | `✓` |
| 운영 클러스터 flash:HDD 비율, Shift 노드 수, 셀 종류 | 공개 안 됨. QLC·TLC라는 단어가 본문에 없음 | Tectonic-Shift 전문 | `?` |

{{% /details %}}

## 3. 리전 단위 계층형 캐시 — 2026년 AI 스토리지 설계 {#tiered-cache}

{{< flow src="_flow/3-학습-읽기-계층.json" />}}

2026년 7월 Meta 엔지니어링 글은 계층을 한 단계 더 쌓았습니다. Meta는 서비스 전반에서 EB급 스토리지 클러스터 수백 개를 운영하고, 그 밑바탕은 여전히 Tectonic입니다. 이 글에서 Tectonic은 리전 단위 멀티테넌트 블록 계층으로, 소거 부호를 쓰고 HDD와 flash 사이의 tiering을 지원한다고 소개됩니다. 그 위의 전역 BLOB 패브릭은 HDD를 최종 원본으로 둡니다.

학습 데이터는 네 계층을 지납니다. 연구자가 잡을 돌릴 리전을 고르면 ingestion이 학습 데이터셋의 스냅샷을 그 리전에 만들고, prefetch()가 원격 데이터를 리전의 분리형 flash 계층(L3)으로 미리 끌어옵니다. L3 데이터는 한 학습 주기 안에서 epoch마다 다시 쓰도록 정해진 기간 동안 유지되고, TTL과 LRU로 비웁니다. GPU 호스트 쪽에서는 로컬 flash(L2)와 남는 메모리(L1)가 앞에 붙습니다. L1은 호스트들의 메모리를 묶은 분산 데이터 캐시로, 평균 적중률은 80%입니다.

메타데이터 경로도 바뀌었습니다. 예전에는 API 서버가 여러 메타데이터 계층을 조회한 뒤 데이터를 대신 날라 줬고, 리전을 넘나드는 조회가 쌓이면 수백 ms가 걸렸습니다. 지금은 SDK가 read plan(경로를 블록 ID·오프셋·크기로 바꾼 목록)만 받아 Tectonic 스토리지 서버에서 직접 스트리밍합니다. 자주 읽는 read plan은 분산 메모리 캐시에 두어 1~2ms에 꺼냅니다.

이 글도 계층별 용량, L3 flash의 셀 종류, 승격·강등 임계값은 밝히지 않았습니다. 2023년의 Shift와 2026년의 L3가 같은 시스템인지도 적혀 있지 않습니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 주장 | 수치·조건 | 출처 | 근거 |
|---|---|---|---|
| EB급 스토리지 클러스터 수백 개 | "hundreds of exabyte-scale storage clusters" | Meta's AI storage blueprint at scale, 2026-07-01 | `✓` |
| Tectonic은 리전 단위, 소거 부호, HDD·flash tiering 지원 | 서술 | 같은 글 | `✓` |
| 전역 BLOB 패브릭의 원본은 HDD | "backed by HDDs as the ultimate source of truth" | 같은 글 | `✓` |
| L1 GPU 호스트 메모리, L2 GPU 호스트 flash, L3 리전 분리형 flash | 계층 이름과 역할 | 같은 글 Figure 4 설명 | `✓` |
| prefetch()로 L3를 미리 채움, TTL·LRU로 유지 | 정해진 기간 유지, 용량·쿼터 인지 | 같은 글 | `✓` |
| 분산 데이터 캐시 평균 적중률 | 80% | 같은 글 | `✓` |
| read-plan 캐시 메타데이터 접근 | 1~2ms | 같은 글 | `✓` |
| 예전 경로의 리전 간 메타데이터 조회 지연 | 수백 ms 누적 | 같은 글 | `✓` |
| 계층별 용량, L3 셀 종류, 승격·강등 임계값 | 공개 안 됨. 본문에 QLC·TLC·Pure 언급 없음 | 같은 글 | `?` |
| Shift와 L3의 관계 | 공개 안 됨 | 두 자료 대조 | `?` |

{{% /details %}}

## 4. QLC는 이 그림의 어디에 들어가는가 {#qlc}

세 자료 어디에도 QLC라는 단어는 없습니다. 그래서 아래는 부록 C의 2025년 QLC 글과 이 부록의 자료를 이은 추론입니다.

2025년 글이 QLC 자리로 짚은 워크로드는 TB당 약 10MB/s와 15~20MB/s입니다. 최신 HDD로는 모자라고 TLC에는 아까운 구간입니다. 이 부록에서 HDD 원본 계층이 맡는 데이터는 그보다 아래쪽이고, Shift 논문이 가정한 학습 읽기(100MB/s/TB)는 한참 위쪽이라 flash 캐시가 받습니다. QLC의 후보 자리는 두 군데로 보입니다. 하나는 HDD 원본의 일부를 대신하는 밀도 높은 읽기 위주 계층이고, 다른 하나는 Shift나 L3처럼 HDD 앞에서 읽기를 흡수하는 flash 계층의 매체입니다. Shift는 쓰기를 PID 루프로 묶고 읽기 miss일 때만 채우므로, 쓰기 수명이 짧은 QLC와 조건이 맞습니다. Meta가 실제로 어느 쪽에 QLC를 넣었는지는 공개되지 않았습니다.

| 계층 | 매체 | 공개된 규모 | 연도 | 근거 |
|---|---|---|---|---|
| 원본 (Tectonic) | HDD (+ 노드당 SSD 1TB 캐시) | 대표 클러스터 1590PB, 노드 4208대 | 2021 | `✓` |
| 원본 (전역 BLOB) | HDD | EB급 클러스터 수백 개 | 2026 | `✓` |
| HDD 앞 flash (Shift) | flash (셀 종류 미공개) | PB급, 노드당 O(10TB) | 2023 | `✓` |
| 리전 flash (L3) | flash (셀 종류 미공개) | 미공개 | 2026 | `?` |
| GPU 호스트 flash·메모리 (L2·L1) | flash·DRAM | L1 적중률 80% | 2026 | `✓` |
| QLC 계층 | QLC (DirectFlash·표준 NVMe) | 미공개. Pure는 FY26 말까지 1~2EB 배포 전망 | 2025 | `Ⓥ` |
| QLC의 실제 위치 | — | 위 두 후보 중 어디인지 미공개 | — | `Σ` `?` |

## 확인하지 못한 항목 {#gaps}

| 항목 | 상태 |
|---|---|
| 계층별 총용량(HDD EB, flash PB) | 세 자료 모두 공개하지 않음 |
| Shift 운영 클러스터의 flash:HDD 비율과 노드 수 | "petabyte-scale"까지만 공개 |
| Shift와 2026년 L3의 관계 | 같은 시스템인지 후속인지 밝히지 않음 |
| L3·Shift flash의 셀 종류(TLC·QLC) | 언급 없음 |
| 2024년 Meta 글의 드라이브당 용량(HDD 20~30TB, QLC 64~150TB) | Blocks & Files 보도로만 봤고 원문은 열지 않아 표에 넣지 않음 |
| Tectonic 논문 표 2의 사용률 | 본문 "~70%"와 표 값(약 79%)이 다름 |
| 세 자료의 그림 안 수치 | PDF 텍스트 레이어와 블로그 본문만 읽음 |

## 참고 자료

- [Facebook's Tectonic Filesystem: Efficiency from Exascale](https://www.usenix.org/system/files/fast21-pan.pdf) — Pan 외, USENIX FAST '21. Table 2, §2~§6
- [Tectonic file system: Consolidating Facebook storage infrastructure](https://engineering.fb.com/2021/06/21/data-infrastructure/tectonic-file-system/) — Meta Engineering, 2021-06-21
- [Tectonic-Shift: A Composite Storage Fabric for Large-Scale ML Training](https://www.usenix.org/conference/atc23/presentation/zhao) — Zhao 외, USENIX ATC '23. Table 1, Figure 6, §3~§6
- [Meta's AI storage blueprint at scale](https://engineering.fb.com/2026/07/01/data-center-engineering/metas-ai-storage-blueprint-at-scale/) — Meta Engineering(Sidharth Bajaj, Venkatraghavan Srinivasan), 2026-07-01
- [A case for QLC SSDs in the data center](https://engineering.fb.com/2025/03/04/data-center-engineering/a-case-for-qlc-ssds-in-the-data-center/) — Meta Engineering, 2025-03-04. [부록 C]({{< relref "/data/block-storage/a3-storage-tiering-qlc/index.md" >}})에서 다룸
- [ZippyDB](https://engineering.fb.com/2021/08/06/core-infra/zippydb/) · [Owl](https://engineering.fb.com/2022/07/14/data-infrastructure/owl-distributing-content-at-meta-scale/) — Meta Engineering. 2026년 글이 메타데이터 저장소와 분산 캐시의 바탕으로 언급
