---
title: "Aurora Graviton 세대 선택 — r8g RI 대비 r9g의 손익분기점"
linkTitle: "Aurora Graviton 세대 비교"
description: "Aurora r9g는 온디맨드로 쓰면 유리하지만 아직 RI가 없다. 1년 약정에서는 처리량이 AWS가 발표한 최대치만큼 늘어도 단가당 처리량이 r8g 전액 선납 RI와 비슷하다."
date: 2026-12-28
lastmod: 2026-12-28
weight: 38
comments: false
url: "/aurora/01-graviton-generations/"
---

# Aurora Graviton 세대 선택 — r8g RI 대비 r9g의 손익분기점

> 가격은 2026-12-18 발행 RDS 가격표와 2026-12-23 발행 Database Savings Plans 가격표 기준입니다. 성능 비교에는 AWS와 Spare Cores, Franck Pachot의 공개 측정값을 사용했습니다. 직접 실험한 결과는 없습니다.

서울에서 Aurora 예약 인스턴스(RI)를 갱신한다면 r7g를 고를 이유는 별로 없습니다. 온디맨드 요금이 거의 같은데 r8g가 더 빠릅니다. 1년치를 전액 선납하면 할인율 차이로 r7g가 오히려 16% 비쌉니다.

그렇다면 2026년 11월에 나온 r9g(Graviton5)에는 r8g보다 얼마까지 더 내도 될까요?

## 1년 약정의 기준이 되는 r8g RI

서울 리전의 Aurora Standard 2xlarge는 가상 CPU(vCPU) 8개와 메모리 64GiB를 갖췄습니다. Aurora MySQL과 Aurora PostgreSQL의 요금은 같습니다.

| 인스턴스 | 온디맨드 시간당 | RI 1년 전액 선납 | RI 시간당 환산 | 할인율 | r6g RI 대비 |
|---|---|---|---|---|---|
| r6g | 1.253달러 | 6,100달러 | 0.696달러 | 44% | 1.00배 |
| r7g | 1.331달러 | 8,511달러 | 0.972달러 | 27% | 1.40배 |
| r8g | 1.332달러 | 7,351달러 | 0.839달러 | 37% | 1.21배 |
| r9g | 서울 미제공 | — | — | — | — |

부하가 낮고 커밋 지연에 여유가 있다면 r6g RI가 가장 쌉니다. 새로 1년 RI를 살 때 가격 대비 성능을 따진다면 비교 기준은 r8g입니다.

r9g를 쓸 수 있는 리전은 버지니아, 오하이오, 오레곤, 프랑크푸르트뿐입니다. 아직 어느 리전에도 r9g RI가 없습니다. r9g 프로비저닝 인스턴스로 1년 약정 할인을 받으려면 Database Savings Plans(DB SP)를 써야 합니다.

버지니아에서 온디맨드 요금 차이가 0.5%에 불과한 r8g와 r9g도 약정 후 실제로 내는 금액을 나타낸 진한 막대만 보면 차이가 뚜렷합니다.

{{< lane src="_lane/2-세대별-시간당-실효-단가.json" />}}

r9g를 한 시간 쓰는 데 r8g RI보다 28% 더 듭니다. 처리량이 이보다 더 늘어야 쿼리 한 건당 비용이 내려갑니다. AWS가 발표한 Aurora r9g의 성능 향상 폭은 r8g 대비 “최대 30%”입니다.

### CPU를 끝까지 쓸 때의 단가당 처리량

AWS가 Graviton 세대별 처리량을 잰 환경은 RDS PostgreSQL m 계열 xlarge입니다. Aurora 실측값은 아닙니다. 테스트 데이터가 모두 메모리에 들어갔고 CPU는 포화 상태였습니다.

이때의 상대 처리량을 버지니아 Aurora 2xlarge의 상대 약정 단가로 나누면 같은 돈으로 얼마나 많은 쿼리를 처리할 수 있는지 비교할 수 있습니다.

| 약정 조합 | 상대 단가 | 상대 처리량 | 단가당 처리량 |
|---|---|---|---|
| r6g + RI | 1.00 | 1.00 | 1.00 |
| r7g + RI | 1.43 | 1.17 | 0.82 |
| r8g + RI | 1.23 | 1.70 | 1.38 |
| r9g + DB SP | 1.57 | 2.21 | 1.41 |

Aurora의 표준은 r 계열이고 m 계열은 없습니다. 같은 세대라면 CPU는 같고 r의 vCPU당 메모리가 m의 두 배입니다. 데이터가 이미 메모리에 다 들어가면 용량 차이는 잘 드러나지 않습니다.

그래도 6세대에서 8세대로 옮길 때의 이득은 표보다 작게 잡는 편이 안전합니다. RDS의 m 계열에서 처리량이 70% 늘었는데, AWS가 Aurora PostgreSQL에서 r6g.2xlarge를 r8g.2xlarge로 바꿨을 때는 50% 늘었습니다.

8세대에서 9세대로 넘어갈 때의 처리량 증가율은 AWS가 Aurora에서 발표한 최대치와 같습니다. 그만큼 늘어도 r9g와 r8g RI의 단가당 처리량은 거의 차이가 없습니다.

{{< details title="r9g RI의 예상 시기와 가격 (추정)" closed="true" >}}

AWS가 예고한 일정은 없습니다. 아래 값은 버지니아 리전 Aurora MySQL 2xlarge의 과거 가격표를 바탕으로 추정했습니다.

| 세대 | 온디맨드 출시 | RI가 처음 실린 가격표 | 걸린 기간 |
|---|---|---|---|
| r7g | 2023년 5월경 | 2023-06-28 | 두 달 이내 |
| r8g | 2024년 11월 | 2025-06-05 | 6~7개월 |
| r9g | 2026년 11월 | 없음 | r8g와 같다면 2027년 5~6월 |

| 할인율 가정 | 1년 전액 선납 | 시간당 환산 | r8g RI 대비 단가 | 단가당 처리량 |
|---|---|---|---|---|
| r8g와 같은 37% | 약 6,120달러 | 0.70달러 | +0.5% | 1.79 |
| r7g와 같은 27% | 약 7,100달러 | 0.81달러 | +16% | 1.54 |

단가당 처리량은 본문 표와 같은 기준이며 r8g RI는 1.38입니다.

r9g RI가 나오지 않을 가능성도 있습니다. 2026년 6월에 나온 RDS m9g에도 2026-12-18 가격표까지 RI가 없습니다. r7g와 r8g의 RI가 나올 때는 DB SP가 없었습니다.

{{< /details >}}

## 메모리 읽기 대역폭과 DB 처리량의 차이

데이터가 모두 메모리에 있다면 메모리에서 더 빨리 읽을수록 쿼리도 그만큼 빨라질까요?

CPU가 메모리에서 초당 읽어 올 수 있는 데이터의 양을 메모리 읽기 대역폭이라고 합니다. Spare Cores가 EC2 r 계열 2xlarge에서 잰 대역폭과 앞의 RDS 처리량을 나란히 놓으면 각각 어느 세대에서 크게 늘었는지 보입니다.

{{< lane src="_lane/3-메모리-대역폭과-처리량의-증가.json" />}}

대역폭이 가장 크게 늘어난 시점은 7세대로 넘어갈 때입니다. 그다음 8세대로 넘어갈 때는 대역폭이 3% 늘어나는 동안 처리량이 45% 뛰었습니다. 9세대에서는 이 도구로 잰 대역폭이 오히려 줄었는데도 처리량은 계속 늘었습니다.

### 인덱스를 따라 읽을 때 중요한 코어와 캐시

온라인 트랜잭션 처리(OLTP) 쿼리는 인덱스를 따라가며 여기저기 흩어진 데이터를 조금씩 읽습니다. 이때는 한꺼번에 얼마나 많이 읽을 수 있느냐보다 다음에 필요한 데이터가 CPU 가까이에 있느냐가 더 중요합니다.

CPU에서 명령을 실행하는 부분이 코어입니다. 코어 가까이에 데이터를 보관하는 고속 메모리를 캐시라고 합니다. L2 캐시는 코어마다 따로 쓰고 L3 캐시는 여러 코어가 공유합니다. 코어가 주 메모리(DRAM)에서 데이터를 읽어 올 때 쓰는 통로가 메모리 채널입니다.

| 하드웨어 | r6g | r7g | r8g | r9g |
|---|---|---|---|---|
| 프로세서 | Graviton2 | Graviton3 | Graviton4 | Graviton5 |
| 코어 | Neoverse N1, 2.5GHz | Neoverse V1, 2.6GHz | Neoverse V2, 2.8GHz | Neoverse V3, 3.3GHz |
| 코어당 L2 | 1MB | 1MB | 2MB | 2MB |
| 공유 L3 | 32MB | 32MB | 36MB | 192MB (16xlarge 이하는 48MB 구역) |
| 물리 CPU(소켓)당 코어 | 64 | 64 | 96 | 192 |
| 메모리 | DDR4 8채널 | DDR5 8채널 | DDR5-5600 12채널 | DDR5-8800 12채널 |
| 메모리 읽기 대역폭 실측 | 129GB/s | 189GB/s | 194GB/s | 169GB/s |
| 메모리 지연 실측 | 98ns | 84ns | 83ns | 82ns |

r8g에서 r9g로 넘어오며 메모리 전송 속도가 빨라져 소켓 전체의 이론 대역폭은 57% 늘었습니다. 그런데 같은 수의 채널을 두 배나 많은 코어가 나눠 씁니다. 코어당 이론 대역폭은 5.6GB/s에서 4.4GB/s로 21% 줄었습니다.

r9g의 강점은 코어와 캐시입니다. 코어의 동작 주파수(클럭)는 18% 올랐고, 코어당 L3는 0.375MB에서 1MB로 2.7배 커졌습니다. 조건에 따라 다음에 실행할 코드를 미리 맞히는 분기 예측도 Neoverse V3에서 나아졌습니다.

8세대에서 두 배로 커진 L2까지 고려하면, 세대별 처리량 추이는 메모리 대역폭보다 코어와 캐시의 변화에 더 잘 들어맞습니다. 다만 여러 사양이 함께 바뀌어 각각 얼마나 기여했는지는 구분할 수 없습니다.

### 읽는 데이터 크기에 따른 r9g의 이점

Spare Cores가 같은 2xlarge에서 읽기 블록을 키워 가며 잰 결과에서 막대가 100을 넘는 구간은 r9g가 r8g보다 빨리 읽은 구간입니다.

{{< lane src="_lane/7-블록-크기별-메모리-대역폭.json" />}}

인덱스 상위 페이지처럼 작고 자주 읽는 데이터가 CPU 캐시에 남아 있을 때 r9g의 이점이 큽니다. 캐시를 벗어나 DRAM에서 읽는 구간에서는 측정 도구에 따라 순서가 뒤바뀝니다. DRAM 대역폭은 두 세대가 비슷한 수준으로 보는 편이 안전합니다.

큰 테이블을 통째로 훑는 분석 쿼리는 대역폭의 영향을 더 많이 받을 수 있습니다. 그래도 DRAM 대역폭만 보고 r9g로 옮길 근거는 약합니다.

## 스토리지 대기로 줄어드는 세대 교체 효과

Aurora가 데이터 페이지를 보관하는 인스턴스 메모리 영역을 버퍼 캐시라고 합니다. 그림에서 위쪽의 읽기 경로와 아래쪽의 커밋 경로를 따라가면 언제 버퍼 캐시만으로 작업을 마칠 수 있는지 보입니다.

{{< flow src="_flow/1-인스턴스와-스토리지의-경계.json" />}}

읽을 페이지가 버퍼 캐시에 있으면 인스턴스 안에서 읽기가 끝납니다. 커밋할 때는 페이지가 메모리에 있어도 스토리지 사본 여섯 곳 중 네 곳에서 로그를 받았다는 응답이 와야 합니다.

스토리지 읽기 지연은 클러스터마다 다릅니다. Franck Pachot가 2023년에 Aurora PostgreSQL r6g.2xlarge 한 대에서 잰 값은 2.2~3.3ms였습니다. 메모리 접근에는 100ns 안팎이 걸리니 스토리지에서 페이지 하나를 가져올 시간에 메모리는 2만 번 넘게 읽을 수 있습니다.

아래 그림은 스토리지 대기 시간을 그대로 두고 인스턴스 안의 처리 속도만 30% 높였을 때 전체 응답 시간이 얼마나 줄어드는지 계산한 결과입니다.

{{< lane src="_lane/5-스토리지-대기-비중과-체감-이득.json" />}}

r8g에서 응답 시간의 4분의 1만 스토리지 대기에 써도 r9g의 처리량 증가율은 약정 단가 차이를 밑돕니다. 이 조건에서는 같은 돈으로 r8g RI가 더 많은 쿼리를 처리합니다.

### 인스턴스와 엔진 버전으로 줄일 수 있는 커밋 지연

앞의 계산에서 고정한 스토리지 대기 시간에 커밋 지연을 전부 넣을 수는 없습니다. 커밋 지연에는 인스턴스가 로그를 만들어 보내고 응답을 처리하는 시간도 들어갑니다. AWS 문서에 따르면 CPU 사용률이 90%를 넘으면 스토리지 통신을 맡은 백그라운드 프로세스가 CPU를 제때 배정받지 못해 I/O 성능이 떨어집니다.

AWS의 Aurora PostgreSQL 측정 결과에서 크기별로 위 두 막대를 비교하면 세대 교체 효과를, 아래 두 막대를 비교하면 엔진 업그레이드 효과를 볼 수 있습니다.

{{< lane src="_lane/4-커밋-지연의-하드웨어와-엔진.json" />}}

2xlarge에서는 엔진 버전을 그대로 두고 r6g를 r8g로 바꾸자 커밋 지연이 34% 줄었습니다. 16xlarge에서는 엔진 버전을 올린 효과가 두 세대를 건너뛴 효과보다 컸습니다. 쓰기가 많은 DB라면 r9g를 기다리기 전에 엔진 버전부터 확인할 만합니다.

### RI 갱신 전에 확인할 대기 이벤트

Aurora에서는 EBS처럼 볼륨 유형이나 초당 입출력 횟수(IOPS)를 지정할 수 없습니다. 스토리지 구성은 Standard와 I/O-Optimized 중에서 고릅니다. 지연을 직접 조절하기는 어려워도 쿼리가 어디서 오래 기다리는지는 확인할 수 있습니다.

Aurora PostgreSQL의 Performance Insights에서 DB 부하 중 가장 큰 비중을 차지하는 항목을 찾아 그림의 화살표를 따라가면 됩니다.

{{< flow src="_flow/6-대기-이벤트별-대응.json" />}}

CPU 비중이 크면 앞에서 계산한 단가당 처리량이 좋은 비교 기준입니다. `IO:XactSync`가 크면 커밋을 묶거나 엔진 버전과 스토리지 구성을 검토합니다. `IO:DataFileRead`가 크다면 더 많은 페이지를 캐시에 보관해 스토리지 읽기를 줄이는 일이 우선입니다.

메모리를 늘리는 방법 외에 r8gd의 Optimized Reads도 있습니다. 인스턴스에 붙은 고속 저장 장치(NVMe)를 버퍼 캐시의 두 번째 층으로 쓰는 기능입니다. 이 계층형 캐시는 Aurora PostgreSQL의 I/O-Optimized 구성에서만 동작합니다. 서울 가격표에 r8gd는 있지만 RI 항목은 없습니다.

{{< details title="스토리지 대기를 확인하는 지표" closed="true" >}}

| 지표 | 위치 | 알 수 있는 것 |
|---|---|---|
| `ReadLatency` | CloudWatch | 디스크 I/O 한 번에 걸린 평균 시간. 단위는 초 |
| `CommitLatency` | CloudWatch | 엔진과 스토리지가 커밋을 마치는 데 걸린 평균 시간. 단위는 밀리초 |
| `BufferCacheHitRatio` | CloudWatch | 버퍼 캐시에서 처리한 요청의 비율 |
| `IO:DataFileRead`, `IO:XactSync` | Performance Insights | Aurora PostgreSQL의 DB 부하 중 읽기와 커밋이 스토리지를 기다린 비중 |

스토리지 노드 내부의 상태는 공개되지 않습니다. 이 지표로는 세대 교체만으로 줄이기 어려운 시간이 얼마나 되는지 가늠할 수 있습니다.

{{< /details >}}

## r9g의 손익분기 단가와 RI 갱신 기준

쿼리 한 건당 비용이 같아지는 r9g 단가는 `r8g RI 단가 × (1 + r8g 대비 실제 처리량 증가율)`입니다. **r9g 단가가 이보다 낮으면 r9g가 유리합니다.**

버지니아 2xlarge에서 현재 DB SP와 할인율을 달리 가정한 RI가 각각 어느 정도의 처리량 증가를 요구하는지 점선 위치로 비교할 수 있습니다.

{{< lane src="_lane/8-r9g의-손익분기-단가.json" />}}

현재 DB SP로 r8g 전액 선납 RI보다 유리하려면 처리량이 AWS 발표 최대치에 가깝게 늘어야 합니다. 비교 대상을 선납 없는 r8g RI(시간당 0.740달러)로 바꾸면 필요한 증가율은 20%로 낮아집니다.

버지니아에서는 손익분기 단가를 온디맨드 대비 할인율로 환산할 수 있습니다. 아직 r9g 가격이 없는 서울에서는 r8g RI 1년 전액 선납액을 기준으로 시간당 단가와 연간 선납액의 상한을 계산할 수 있습니다.

| r8g 대비 r9g 처리량 증가 | 버지니아에서 필요한 할인율 | 서울 r9g 시간당 단가 상한 | 서울 1년 선납액 상한 |
|---|---|---|---|
| +30% (AWS 발표 최대치) | 19% 이상 | 1.091달러 | 9,556달러 |
| +20% | 25% 이상 | 1.007달러 | 8,821달러 |
| +10% | 31% 이상 | 0.923달러 | 8,086달러 |

온디맨드로 쓰거나 이미 DB SP로 약정했다면 세대 간 가격 차이가 작아 r9g가 낫습니다. 1년 안에 r9g로 옮길 계획이라면 할인율이 낮아도 DB SP가 맞습니다. RI는 다른 세대로 옮길 수 없지만 DB SP는 r7g부터 세대를 바꿔 쓸 수 있습니다.

**지금 1년 약정을 새로 산다면 대부분의 DB에는 r8g RI가 유리합니다.** 메모리 대역폭만으로는 r9g의 약정 단가 차이를 만회할 만큼 처리량이 늘어난다고 보기 어렵습니다.

앞으로 버지니아에서 r9g RI가 r7g처럼 27% 할인으로 나온다면 처리량이 16% 늘어야 합니다. 앞의 스토리지 대기 계산에 대입하면 대기 비중이 39% 미만인 DB에서 r9g가 앞섭니다. 이 가격이라면 CPU 비중이 큰 DB부터 옮길 만합니다.

r8g와 같은 37% 할인이라면 처리량이 0.5%만 늘어도 r9g가 유리합니다. 이때는 거의 모든 DB에서 r8g RI를 새로 살 이유가 없어집니다.

{{< details title="근거와 측정 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| RI 시간당 환산 | 전액 선납 금액을 8,760시간으로 나눈 값. 버지니아 2xlarge 선납액은 r6g 4,958달러, r7g 7,070달러, r8g 6,097달러 |
| r9g RI 부재 | 버지니아, 오하이오, 오레곤, 프랑크푸르트의 RDS 가격표에 온디맨드 항목만 있음 |
| I/O-Optimized | 인스턴스 온디맨드 요금이 30% 비싸고, RI는 정규화 단위를 30% 더 소비 |
| Aurora 9세대 성능 | AWS 발표의 “최대 30%”, 가격 대비 성능은 “최대 22%”. 엔진, 버전, 워크로드에 따라 다름 |
| 세대별 처리량 | RDS PostgreSQL 17.10, m6g~m9g xlarge, Sysbench OLTP 읽기·쓰기, 100스레드 30분, 5회 중앙값. 데이터가 모두 메모리에 들어가고 CPU가 포화된 조건. QPS 27,816 / 32,529 / 47,177 / 61,495. Aurora 측정값이 아님 |
| m과 r의 차이 | Spare Cores의 2xlarge PassMark 데이터베이스 연산 점수에서 같은 세대의 m과 r은 2% 이내로 비슷함 |
| Aurora r 계열 처리량 | Aurora PostgreSQL 15.10, I/O-Optimized, HammerDB. r6g.2xlarge 119,104 NOPM, r8g.2xlarge 178,950 NOPM. 16xlarge에서는 30% 증가 |
| 메모리 대역폭 | Spare Cores의 EC2 r6g~r9g 2xlarge 측정. LMbench `bw_mem` 읽기, 256MB 블록. 다른 도구인 membench에서는 124 / 169 / 142 / 162GB/s로 8세대와 9세대의 순서가 바뀜. 어느 쪽도 처리량 증가와 비례하지 않음 |
| 블록 크기별 대역폭 | r8g와 r9g 2xlarge의 `bw_mem` 읽기. 다른 도구인 membench의 DRAM 읽기는 142GB/s에서 162GB/s로 14% 높음 |
| 손익분기 단가 | r8g 1년 전액 선납 RI의 시간당 환산액에 (1 + 실제 처리량 증가율)을 곱한 값. 버지니아 0.696달러, 서울 0.839달러 기준. 서울 r9g 가격은 아직 없음 |
| 메모리 지연 | Spare Cores의 EC2 2xlarge 측정. membench, 64MB 블록 |
| 코어당 이론 대역폭 | 채널 12개 × 8바이트 × 전송 속도를 소켓의 코어 수로 나눈 계산값. 실제 VM에 배정되는 대역폭은 공개되지 않음 |
| 스토리지 읽기 지연 | Franck Pachot의 2023년 측정. Aurora PostgreSQL 14.9, 순차 스캔 |
| 커밋 지연 | HammerDB TPROC-C, I/O-Optimized. 2xlarge는 가상 사용자 128명, 16xlarge는 512명 |
| 스토리지 대기 계산 | 스토리지 대기 시간은 고정하고 나머지 시간만 1.3으로 나눈 값. 동시 실행 수는 같다고 가정 |
| 9세대 엔진 버전 | Aurora PostgreSQL은 14.17, 15.10, 16.8, 17.4, 18.3부터, Aurora MySQL은 3.08.0부터 지원하되 중간에 빠진 버전이 있음 |

{{< /details >}}

## 참고 자료

- [Amazon Aurora and RDS now support Graviton5-based R9g database instances](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-aurora-rds-postgresql-mysql-mariadb-r9g-instances/)
- [RDS 가격표 (서울)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/ap-northeast-2/index.csv)
- [RDS 가격표 (버지니아)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/us-east-1/index.csv)
- [RDS 가격표의 과거 버전 목록](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/index.json)
- [Database Savings Plans 요금](https://aws.amazon.com/savingsplans/database-pricing/)
- [Reserved DB instances for Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/USER_WorkingWithReservedDBInstances.html)
- [Aurora의 DB 인스턴스 클래스별 지원 엔진](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.DBInstanceClass.SupportAurora.html)
- [AWS Graviton Technical Guide](https://github.com/aws/aws-graviton-getting-started)
- [Amazon Science, Graviton5의 설계](https://www.amazon.science/blog/graviton5s-improved-design-increases-speed-and-energy-efficiency-beyond-moores-law)
- [Amazon EC2 R8g instances](https://aws.amazon.com/ec2/instance-types/r8g/)
- [Boosting Amazon RDS for PostgreSQL with AWS Graviton5](https://aws.amazon.com/blogs/database/boosting-amazon-rds-with-aws-graviton5-benchmarks/)
- [Aurora PostgreSQL on Graviton4-based R8g instances](https://aws.amazon.com/blogs/database/achieve-up-to-1-7-times-higher-write-throughput-and-1-38-times-better-price-performance-with-amazon-aurora-postgresql-on-aws-graviton4-based-r8g-instances)
- [Spare Cores, AWS Graviton5 Benchmarks](https://sparecores.com/article/aws-graviton5-benchmarks)
- [Franck Pachot, Amazon Aurora PostgreSQL shared buffers and cache](https://dev.to/aws-heroes/amazon-aurora-and-postgresql-buffer-cache-n67)
- [IO:XactSync 대기 이벤트](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/apg-waits.xactsync.html)
- [Aurora의 CloudWatch 지표](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.AuroraMonitoring.Metrics.html)
- [Aurora Optimized Reads](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.optimized.reads.html)
