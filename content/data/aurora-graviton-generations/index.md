---
title: "Aurora Graviton 세대 선택 — r8g RI에서 r9g로 넘어갈 조건"
linkTitle: "Aurora Graviton 세대 선택"
description: "버지니아에서 Aurora r9g의 1년 약정 단가는 r8g 전액 선납 RI보다 28% 높다. Aurora PostgreSQL 공개 실측에서 r9g는 작업에 따라 23~41% 빨랐고, 약정 단가로 계산한 건당 비용 차이는 10% 안쪽이었다."
date: 2026-12-28
lastmod: 2026-12-28
weight: 38
comments: false
url: "/aurora/01-graviton-generations/"
---

# Aurora Graviton 세대 선택 — r8g RI에서 r9g로 넘어갈 조건

> 가격은 2026-12-18 발행 RDS 가격표와 2026-12-23 발행 Database Savings Plans 가격표 기준입니다. 성능 수치는 AWS와 Spare Cores, Qiita의 asahide, Franck Pachot가 공개한 측정값입니다. 직접 실험한 결과는 없습니다.

서울에서 Aurora 예약 인스턴스(RI)를 갱신할 때 r7g를 다시 살 이유는 별로 없습니다. r8g가 더 빠른 데다 1년치를 전액 선납하면 오히려 r7g에 16%를 더 내야 합니다.

한 세대 더 올라가면 어떨까요? 2026년 11월에 나온 r9g(Graviton5)는 아직 어느 리전에서도 RI로 살 수 없습니다.

## 1년 약정으로 벌어지는 가격 차이

서울 리전의 Aurora Standard 2xlarge는 가상 CPU(vCPU) 8개와 메모리 64GiB를 갖췄습니다. Aurora MySQL과 Aurora PostgreSQL의 요금은 같습니다.

| 인스턴스 | 온디맨드 시간당 | RI 1년 전액 선납 | RI 시간당 환산 | 할인율 | r6g RI 대비 |
|---|---|---|---|---|---|
| r6g | 1.253달러 | 6,100달러 | 0.696달러 | 44% | 1.00배 |
| r7g | 1.331달러 | 8,511달러 | 0.972달러 | 27% | 1.40배 |
| r8g | 1.332달러 | 7,351달러 | 0.839달러 | 37% | 1.21배 |
| r9g | 서울 미제공 | — | — | — | — |

온디맨드 요금이 거의 같은 r7g와 r8g의 가격 차이는 RI 할인율에서 생깁니다. 부하가 낮고 커밋 지연에 여유가 있다면 r6g RI가 가장 싸지만, 새로 1년을 약정하면서 가격 대비 성능을 따질 때의 기준은 r8g입니다.

r9g를 쓸 수 있는 곳은 버지니아, 오하이오, 오레곤, 프랑크푸르트뿐입니다. r9g 프로비저닝 인스턴스로 1년 약정 할인을 받으려면 Database Savings Plans(DB SP)를 써야 합니다.

버지니아에서 r8g와 r9g의 온디맨드 단가 차이는 0.5%인데, 할인분을 뺀 진한 막대만 보면 간격이 벌어집니다.

{{< lane src="_lane/2-세대별-시간당-실효-단가.json" />}}

r9g에 DB SP를 적용해도 시간당 요금은 r8g 전액 선납 RI보다 28% 높습니다. 같은 시간에 처리하는 쿼리 수가 그보다 더 늘어야 r9g의 건당 비용이 내려갑니다.

## Aurora PostgreSQL 실측으로 계산한 건당 비용

2026년 11월 asahide가 Qiita에 공개한 Aurora PostgreSQL 실측에서 r9g는 r8g보다 23~41% 빨랐습니다. 버지니아에서 두 세대의 xlarge(vCPU 4개, 메모리 32GiB)를 한 대씩 두고 pgbench를 세 번씩 실행한 결과입니다. 엔진은 18.6, 스토리지 구성은 I/O-Optimized였습니다.

그림에서 왼쪽 점선은 선납 없는 r8g RI와, 오른쪽 점선은 전액 선납 RI와 건당 비용이 같아지는 지점입니다.

{{< lane src="_lane/9-워크로드별-실측-증가율.json" />}}

같은 데이터를 메모리에서 읽어도 동시 접속이 4개일 때는 전액 선납 기준에 못 미쳤고, 8개와 32개일 때는 넘었습니다. 이때 DB가 CPU를 얼마나 썼는지 보면 차이가 더 뚜렷합니다.

| 워크로드 | r8g | r9g | 증가율 | DB CPU 사용률 | r8g 전액 선납 RI 대비 r9g 건당 비용 |
|---|---|---|---|---|---|
| 쓰기 혼합, 동시 접속 32 | 4,606 TPS | 6,516 TPS | +41% | 84~88% | -9.5% |
| 메모리 내 읽기, 동시 접속 8 | 57,716 TPS | 79,407 TPS | +38% | 80~91% | -7.6% |
| 메모리 내 읽기, 동시 접속 32 | 61,293 TPS | 81,892 TPS | +34% | 97~99% | -4.8% |
| 메모리 초과 읽기, 동시 접속 32 | 20,245 TPS | 26,208 TPS | +29% | 81~89% | -1.1% |
| 메모리 내 읽기, 동시 접속 4 | 52,609 TPS | 65,950 TPS | +25% | 45~60% | +2.0% |
| 분석 쿼리 3종 | 8~71초 | 7~56초 | +23~27% | 27~31% | +0.4~3.7% |

마지막 열은 xlarge 실측에 버지니아 2xlarge의 약정 단가 비율을 적용한 계산값입니다. 음수면 DB SP를 쓰는 r9g가 쌉니다.

CPU를 80% 넘게 쓴 온라인 트랜잭션 처리(OLTP) 중 쓰기 혼합과 메모리 내 읽기에서는 r9g가 건당 약 5~10% 쌌습니다. 데이터가 메모리 용량을 넘는 읽기에서도 r9g가 근소하게 앞섰습니다. CPU에 여유가 있는 읽기와 분석 쿼리에서는 r8g RI가 0~4% 쌌습니다.

근거가 된 실측은 xlarge 한 크기에서 비교한 사례 한 건입니다. 특히 쓰기 혼합에서 r8g 대비 r9g의 처리량은 회차마다 1.48배, 1.41배, 1.36배로 내려갔습니다. 측정자도 세 번째 회차에서 하락이 멈췄는지는 알 수 없다고 밝혔습니다.

### 처리량 증가가 청구액을 줄이는 조건

건당 비용이 낮아져도 같은 크기의 인스턴스를 같은 대수만큼 쓰면 청구액은 줄지 않습니다. CPU에 여유가 있는 단일 writer를 r9g로 바꾸면 시간당 28%를 더 냅니다. 이때 기대할 수 있는 이득은 낮은 CPU 사용률과 짧은 응답 시간입니다.

Qiita 실측에서 평균 응답 시간은 쓰기 혼합이 6.95ms에서 4.91ms로, 메모리 초과 읽기가 1.58ms에서 1.22ms로 줄었습니다.

비용을 아끼려면 늘어난 처리량으로 인스턴스 크기를 한 단계 올릴 일을 피하거나 읽기 복제본을 줄일 수 있어야 합니다. 버지니아에서 같은 부하를 감당한다고 가정하면 다음과 같습니다.

| 비용을 줄이는 조건 | r8g 1년 전액 선납 RI | r9g DB SP | 절감률 |
|---|---|---|---|
| 크기 상향을 피할 때 | 4xlarge, 시간당 1.391달러 | 2xlarge, 시간당 0.888달러 | 36% |
| 같은 크기의 읽기 복제본을 줄일 때 | 4대 | 3대 | 4% |

## r9g의 강점인 코어와 캐시

데이터가 전부 메모리에 들어간다면 CPU가 메모리에서 초당 읽어 올 수 있는 데이터의 양, 곧 메모리 읽기 대역폭이 늘어난 만큼 쿼리도 빨라질까요?

세대별로 어느 쪽이 더 크게 늘었는지 Spare Cores가 EC2 r 계열 2xlarge에서 잰 대역폭과 AWS가 RDS PostgreSQL m 계열 xlarge에서 잰 처리량을 나란히 놓고 비교해 볼 수 있습니다.

{{< lane src="_lane/3-메모리-대역폭과-처리량의-증가.json" />}}

7세대에서 8세대로 넘어갈 때 대역폭은 3% 늘었는데 처리량은 45% 뛰었습니다. 9세대에서는 이 도구로 잰 대역폭이 줄어도 처리량은 계속 늘었습니다.

그림의 처리량은 Aurora 실측값이 아닙니다. Aurora의 표준은 r 계열이고 m 계열은 없습니다. 다만 같은 세대의 m과 r은 CPU가 같고, 이 테스트에서는 데이터가 모두 메모리에 들어가 두 계열의 메모리 용량 차이가 잘 드러나지 않습니다.

### 인덱스를 따라 읽을 때의 CPU 성능

OLTP 쿼리는 인덱스를 따라가며 여기저기 흩어진 데이터를 조금씩 읽습니다. 이때는 한꺼번에 얼마나 많이 읽을 수 있느냐보다 다음에 필요한 데이터가 CPU 가까이에 있느냐가 더 중요합니다.

CPU에서 명령을 실행하는 부분이 코어이고, 그 곁에 데이터를 보관하는 고속 메모리가 캐시입니다. L2 캐시는 코어마다 따로 쓰고 L3 캐시는 여러 코어가 공유합니다. 코어가 주 메모리(DRAM)에서 데이터를 읽어 오는 통로를 메모리 채널이라고 합니다.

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

r9g는 r8g보다 코어의 동작 주파수(클럭)가 18% 높고, 코어당 L3 용량은 0.375MB에서 1MB로 2.7배 커졌습니다. Neoverse V3에서는 조건에 따라 다음에 실행할 코드를 미리 맞히는 분기 예측도 나아졌습니다.

8세대에서 L2가 두 배로 커진 점까지 고려하면 세대별 처리량 추이는 메모리 대역폭보다 코어와 캐시의 변화에 더 잘 들어맞습니다. 여러 사양이 함께 바뀌어 각각 얼마나 기여했는지는 구분할 수 없습니다.

### CPU 캐시를 벗어난 뒤의 읽기 대역폭

r9g는 메모리 전송 속도가 빨라져 소켓 전체의 이론 대역폭이 r8g보다 57% 큽니다. 그런데 같은 수의 채널을 두 배나 많은 코어가 나눠 씁니다. 코어당 이론 대역폭은 5.6GB/s에서 4.4GB/s로 21% 줄었습니다.

Spare Cores가 EC2 2xlarge에서 읽는 데이터 덩어리(블록)를 키워 가며 잰 결과에서 100을 넘는 구간은 r9g가 더 빨리 읽은 구간입니다.

{{< lane src="_lane/7-블록-크기별-메모리-대역폭.json" />}}

인덱스 상위 페이지처럼 작고 자주 읽는 데이터가 CPU 캐시에 남아 있을 때 r9g의 이점이 큽니다. DRAM에서 읽는 구간은 측정 도구에 따라 순서가 뒤바뀌어 두 세대의 대역폭을 비슷한 수준으로 보는 편이 안전합니다.

큰 테이블을 통째로 훑는 분석 쿼리는 대역폭에 더 민감할 수 있습니다. 그래도 DRAM 대역폭만 보고 r9g를 고를 근거는 약합니다.

## 스토리지 대기가 세대 교체 효과에 미치는 영향

Aurora가 데이터 페이지를 보관하는 인스턴스 메모리 영역을 버퍼 캐시라고 합니다. 그림에서 읽기와 커밋 경로를 따라가면 어떤 작업이 버퍼 캐시에서 끝나는지 알 수 있습니다.

{{< flow src="_flow/1-인스턴스와-스토리지의-경계.json" />}}

읽을 페이지가 버퍼 캐시에 있으면 스토리지까지 갈 필요가 없습니다. 커밋할 때는 페이지가 메모리에 있어도 스토리지 사본 여섯 곳 중 네 곳에서 로그를 받았다는 응답이 와야 합니다.

스토리지에서 페이지 하나를 읽는 데 걸리는 시간은 클러스터와 시점마다 다릅니다. Franck Pachot가 2023년 Aurora PostgreSQL r6g.2xlarge 한 대에서 잰 값은 2.2~3.3ms였습니다. 2026년 Qiita 실측의 `ReadLatency`는 r8g가 0.94~0.99ms, r9g가 0.82~0.84ms였습니다. 메모리 접근에는 100ns 안팎이 걸리니 페이지 하나를 가져올 시간에 메모리는 1만~3만 번 읽을 수 있습니다.

### 스토리지에서 읽어도 CPU가 바쁜 경우

Qiita에서 메모리보다 큰 데이터를 읽을 때도 DB CPU 사용률은 81~89%였습니다. r9g는 r8g보다 초당 읽기 횟수가 28% 많았고 한 번 읽는 데 걸린 시간도 14% 짧았습니다. 스토리지를 자주 읽는 쿼리에서도 CPU가 병목일 수 있습니다.

CPU에 여유가 있는데 응답 시간의 대부분을 스토리지를 기다리는 데 쓴다면 어떨까요? 그림은 동시 실행 수와 스토리지 대기 시간을 그대로 두고 인스턴스 안의 처리 속도만 30% 높였을 때의 계산값입니다.

{{< lane src="_lane/5-스토리지-대기-비중과-체감-이득.json" />}}

이 가정에서는 응답 시간의 4분의 1만 스토리지 대기에 써도 처리량 증가율이 약정 단가 차이를 밑돕니다. 같은 돈으로 r8g 전액 선납 RI가 더 많은 쿼리를 처리할 수 있습니다.

### 인스턴스와 엔진 버전에 따른 커밋 지연

커밋 지연을 전부 고정된 대기 시간으로 잡을 수는 없습니다. 인스턴스가 로그를 만들어 보내고 응답을 처리하는 시간도 들어가기 때문입니다. AWS 문서에 따르면 CPU 사용률이 90%를 넘으면 스토리지 통신을 맡은 백그라운드 프로세스가 CPU를 제때 배정받지 못해 I/O 성능이 떨어집니다.

AWS의 Aurora PostgreSQL 측정에서 크기별로 위쪽 두 막대는 세대만, 아래쪽 두 막대는 엔진 버전만 바꾼 결과입니다.

{{< lane src="_lane/4-커밋-지연의-하드웨어와-엔진.json" />}}

2xlarge에서는 엔진 버전을 유지한 채 r6g를 r8g로 바꾸자 커밋 지연이 34% 줄었습니다. Qiita 실측에서도 r8g에서 r9g로 옮겼을 때 `CommitLatency`가 3.0~3.1ms에서 2.1~2.3ms로 줄었습니다.

16xlarge에서는 엔진 버전을 올린 효과가 두 세대를 건너뛴 효과보다 컸습니다. 쓰기가 많은 DB라면 r9g를 기다리기 전에 엔진 버전부터 확인할 만합니다.

### 클라이언트와 스토리지가 나눠 쓰는 네트워크 대역폭

Aurora 인스턴스는 클라이언트와 통신할 때나 클러스터 볼륨에 접근할 때나 같은 네트워크 대역폭을 씁니다. AWS 문서에서 인스턴스 사양표의 EBS 대역폭은 인스턴스 로컬 스토리지에만 해당합니다.

4xlarge 이하에서는 기본 대역폭을 넘어 일시적으로 더 전송할 때 버스트 크레딧을 씁니다. 크레딧을 다 쓰면 사양표에 적힌 최대 속도를 유지할 수 없습니다.

그림의 EC2 2xlarge 사양에서 빗금을 뺀 구간을 보면 크레딧 없이 계속 쓸 수 있는 대역폭을 비교할 수 있습니다.

{{< lane src="_lane/10-네트워크-기본과-버스트-대역폭.json" />}}

r8g에서 r9g로 바꿀 때 기본 대역폭은 13%만 늘어납니다. 4xlarge로 크기를 올리면 최대치는 같아도 기본 대역폭은 두 배가 됩니다. r8g는 7.5Gbps, r9g는 8.5Gbps입니다. 8xlarge부터는 기본과 최대의 구분이 없습니다.

Aurora에서도 EC2와 같은 값이라고 AWS 블로그에서 확인되는 것은 db.r6g.2xlarge와 db.r8gd.2xlarge 같은 일부 인스턴스입니다. 일반 r8g와 r9g의 값은 Aurora 자료에 공개되지 않았습니다.

Qiita 실측의 메모리 초과 읽기에서 초당 읽기 횟수에 페이지 크기 8KB를 곱하면 스토리지 읽기만으로 r8g는 약 1.5Gbps, r9g는 약 1.9Gbps를 씁니다. EC2 xlarge의 기본 대역폭은 각각 1.875Gbps와 2.1Gbps입니다. 10분짜리 테스트라 크레딧으로 버텼을 수 있지만 같은 부하가 이어지면 기본 대역폭에 닿는 수준입니다.

AWS는 CloudWatch의 `NetworkThroughput`(클라이언트 통신)과 `StorageNetworkThroughput`(스토리지 통신)을 더한 값이 인스턴스 클래스의 한도보다 작아야 한다고 안내합니다. 스토리지에서 많이 읽는 DB라면 세대를 바꾸기 전에 이 합계를 기본 대역폭과 비교해 볼 만합니다.

### RI 갱신 전에 확인할 대기 이벤트

Aurora에서는 EBS처럼 볼륨 유형이나 초당 입출력 횟수(IOPS)를 지정할 수 없습니다. 스토리지 구성은 Standard와 I/O-Optimized 중에서 고릅니다. 두 구성의 손익분기 계산은 [2편 Aurora I/O-Optimized 전환]({{< relref "/data/aurora-io-optimized/index.md" >}})에 있습니다.

지연을 직접 조절하기 어려울 때는 Aurora PostgreSQL의 Performance Insights에서 DB 부하 중 가장 큰 비중을 차지하는 항목을 찾아 그림의 화살표를 따라가면 됩니다.

{{< flow src="_flow/6-대기-이벤트별-대응.json" />}}

CPU 비중이 크면 세대별 처리량과 약정 단가를 견줘 볼 만합니다. `IO:XactSync`가 크면 커밋을 묶거나 엔진 버전과 스토리지 구성을 검토합니다. `IO:DataFileRead`가 크다면 더 많은 페이지를 캐시에 보관해 스토리지 읽기를 줄이는 일이 우선입니다.

메모리를 늘리는 방법 외에 r8gd의 Optimized Reads도 있습니다. 인스턴스에 붙은 고속 저장 장치(NVMe)를 버퍼 캐시의 두 번째 층으로 쓰는 기능입니다. 이 계층형 캐시는 Aurora PostgreSQL의 I/O-Optimized 구성에서만 동작합니다.

AWS가 메모리의 네 배 크기인 데이터로 같은 세대의 r6g.8xlarge와 r6gd.8xlarge를 비교했을 때 평균 지연은 60ms에서 11.5ms로 줄고 최대 처리량은 2.6배가 됐습니다. 서울에서는 r8gd를 쓸 수 있지만 RI가 없습니다. I/O-Optimized 구성에서 r8gd에 DB SP를 적용한 단가는 r8g RI보다 43% 높습니다.

## r9g의 손익분기 단가와 리전별 선택 기준

쿼리 한 건당 비용이 같아지는 r9g의 시간당 단가는 다음 식으로 구할 수 있습니다.

`r9g 손익분기 단가 = r8g RI 단가 × (1 + r8g 대비 실제 처리량 증가율)`

r9g 단가가 이보다 낮으면 r9g가 유리합니다. 공개 실측에서 두 세대의 건당 비용 차이는 어느 쪽이든 10% 안쪽이었습니다. 운영 DB의 복제본으로 두 세대를 비교해 얻은 증가율을 넣는 편이 안전합니다.

버지니아에서는 손익분기 단가를 온디맨드 대비 할인율로 환산할 수 있습니다. 아직 r9g 가격이 없는 서울에서는 r8g 1년 전액 선납 RI를 기준으로 얼마까지 낼 만한지 계산할 수 있습니다.

| r8g 대비 r9g 처리량 증가 | 버지니아에서 필요한 할인율 | 서울 r9g 시간당 단가 상한 | 서울 1년 선납액 상한 |
|---|---|---|---|
| +30% (AWS 발표 최대치) | 19% 이상 | 1.091달러 | 9,556달러 |
| +20% | 25% 이상 | 1.007달러 | 8,821달러 |
| +10% | 31% 이상 | 0.923달러 | 8,086달러 |

### 서울에서 갱신할 RI의 약정 기간

서울에서 지금 갱신한다면 **r8g RI를 1년 약정하는 편이 낫습니다.** r8g가 버지니아에 나온 뒤 서울에 오기까지 Aurora PostgreSQL은 약 11개월, Aurora MySQL은 약 15개월 걸렸습니다.

r9g도 같은 간격으로 나온다면 서울 출시는 2027년 10월~2028년 2월로 추정됩니다. 지금 사는 1년 RI가 만료될 무렵입니다. 3년을 약정하면 그때 r9g로 옮길 수 없습니다.

### r9g를 쓸 수 있는 리전의 약정 선택

버지니아에서 r9g DB SP가 r8g RI보다 유리해지는 처리량 증가율은 전액 선납 기준으로 28%, 선납 없는 RI(시간당 0.740달러) 기준으로 20%입니다.

- CPU를 80% 넘게 쓰는 OLTP에서 크기 상향을 피하거나 복제본을 줄일 수 있다면 r9g DB SP가 유리하다.
- CPU에 여유가 있는 읽기나 분석 쿼리가 중심이면 실측 기준으로 r8g 전액 선납 RI가 조금 더 싸다. r9g를 고를 이유는 짧은 응답 시간이다.
- 온디맨드로 쓰거나 이미 DB SP로 약정했다면 가격 차이가 0.5%뿐이라 r9g가 낫다.
- 1년 안에 r9g로 옮길 계획이면 할인율이 낮아도 DB SP가 맞다. RI는 다른 세대로 옮길 수 없고 DB SP는 r7g부터 세대를 바꿔 쓸 수 있다.

### r9g RI가 나올 때의 손익분기점

r9g RI가 r7g처럼 27% 할인으로 나오면 처리량이 16%만 늘어도 r8g 전액 선납 RI보다 유리합니다. Qiita 실측에서 증가율이 가장 낮았던 작업도 23%였으니 측정한 모든 워크로드에서 r9g가 앞섭니다. r8g와 같은 37% 할인이라면 필요한 증가율은 0.5%입니다.

{{< details title="r9g RI의 예상 시기와 가격 (추정)" closed="true" >}}

AWS가 예고한 일정은 없습니다. 버지니아 리전 Aurora MySQL 2xlarge의 과거 가격표에서 온디맨드 출시와 RI 판매 사이의 간격을 추정한 결과입니다.

| 세대 | 온디맨드 출시 | RI가 처음 실린 가격표 | 걸린 기간 |
|---|---|---|---|
| r7g | 2023년 5월경 | 2023-06-28 | 두 달 이내 |
| r8g | 2024년 11월 | 2025-06-05 | 6~7개월 |
| r9g | 2026년 11월 | 없음 | r8g와 같다면 2027년 5~6월 |

| 할인율 가정 | 1년 전액 선납 | 시간당 환산 | r8g RI 대비 단가 | 단가당 처리량 |
|---|---|---|---|---|
| r8g와 같은 37% | 약 6,120달러 | 0.70달러 | +0.5% | 1.79 |
| r7g와 같은 27% | 약 7,100달러 | 0.81달러 | +16% | 1.54 |

단가당 처리량은 아래 ‘6~9세대 전체 추세’의 표와 같은 기준입니다. r6g RI를 1로 놓으면 r8g RI는 1.38입니다.

서울 출시 시기를 추정하는 데 쓴 r8g의 리전별 판매 기록은 다음과 같습니다.

| r8g | 버지니아 | 서울 |
|---|---|---|
| 온디맨드 | 2024년 11월 | Aurora PostgreSQL 2025년 10월, Aurora MySQL 2026년 2월 |
| RI | 2025년 6월 | Aurora MySQL 2026년 7월, Aurora PostgreSQL 2026년 8월 |

r9g RI가 나오지 않을 가능성도 있습니다. 2026년 6월에 나온 RDS m9g에도 2026-12-18 가격표까지 RI가 없습니다. r7g와 r8g의 RI가 나올 때는 DB SP가 없었습니다.

{{< /details >}}

{{< details title="약정 옵션별 단가" closed="true" >}}

서울 리전 Aurora Standard 2xlarge의 시간당 환산 단가와 온디맨드 대비 할인율입니다.

| 약정 | r6g | r7g | r8g |
|---|---|---|---|
| 1년 선납 없음 | 0.823달러 (34%) | 1.025달러 (23%) | 0.892달러 (33%) |
| 1년 부분 선납 | 0.711달러 (43%) | 0.998달러 (25%) | 0.866달러 (35%) |
| 1년 전액 선납 | 0.696달러 (44%) | 0.972달러 (27%) | 0.839달러 (37%) |
| 3년 | 전액 선납 0.468달러 (63%) | 전액 선납 0.705달러 (47%) | 선납 없음만 0.626달러 (53%) |
| DB SP 1년 | 대상 아님 | 1.065달러 (20%) | 1.066달러 (20%) |

할인율은 인스턴스 크기에 관계없이 같습니다. r8g RI에서 전액 선납과 선납 없음의 할인율 차이는 4%p입니다. 선납 없이 1년을 약정하면 DB SP가 r8g RI보다 19% 비싼 대신 세대와 엔진, 리전을 바꿀 수 있습니다.

{{< /details >}}

{{< details title="6~9세대 전체 추세" closed="true" >}}

AWS가 Graviton 네 세대의 처리량을 비교한 환경은 RDS PostgreSQL m 계열 xlarge입니다. 테스트 데이터가 모두 메모리에 들어갔고 CPU는 포화 상태였습니다.

아래 표는 이때의 상대 처리량을 버지니아 Aurora 2xlarge의 상대 약정 단가로 나눈 계산값입니다. Aurora에서 네 세대의 처리량을 직접 비교한 결과는 아닙니다.

| 약정 조합 | 상대 단가 | 상대 처리량 | 단가당 처리량 |
|---|---|---|---|
| r6g + RI | 1.00 | 1.00 | 1.00 |
| r7g + RI | 1.43 | 1.17 | 0.82 |
| r8g + RI | 1.23 | 1.70 | 1.38 |
| r9g + DB SP | 1.57 | 2.21 | 1.41 |

같은 세대의 m과 r은 CPU가 같고 r의 vCPU당 메모리가 m의 두 배입니다. 데이터가 이미 메모리에 다 들어가는 조건에서는 용량 차이가 잘 드러나지 않습니다.

그래도 r6g에서 r8g로 옮길 때의 이득은 표보다 작게 잡는 편이 안전합니다. RDS m 계열에서는 처리량이 70% 늘었지만, AWS가 Aurora PostgreSQL에서 r6g.2xlarge를 r8g.2xlarge로 바꿨을 때는 50% 늘었습니다.

RDS m 계열에서 8세대와 9세대의 처리량 차이는 AWS가 Aurora에서 발표한 최대치와 비슷합니다. 이 정도로 늘면 r9g DB SP와 r8g 전액 선납 RI의 단가당 처리량은 거의 같습니다.

{{< /details >}}

{{< details title="스토리지 대기를 확인하는 지표" closed="true" >}}

| 지표 | 위치 | 알 수 있는 것 |
|---|---|---|
| `ReadLatency` | CloudWatch | 디스크 I/O 한 번에 걸린 평균 시간. 단위는 초 |
| `CommitLatency` | CloudWatch | 엔진과 스토리지가 커밋을 마치는 데 걸린 평균 시간. 단위는 밀리초 |
| `BufferCacheHitRatio` | CloudWatch | 버퍼 캐시에서 처리한 요청의 비율 |
| `NetworkThroughput` + `StorageNetworkThroughput` | CloudWatch | 클라이언트 통신과 스토리지 통신이 함께 쓴 네트워크 대역폭. 인스턴스의 기본 대역폭과 비교 |
| `IO:DataFileRead`, `IO:XactSync` | Performance Insights | Aurora PostgreSQL의 DB 부하 중 읽기와 커밋이 스토리지를 기다린 비중 |

스토리지 노드 내부의 상태는 공개되지 않습니다. 이 지표로는 세대 교체만으로 줄이기 어려운 시간이 얼마나 되는지 가늠할 수 있습니다.

{{< /details >}}

{{< details title="근거와 측정 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| RI 시간당 환산 | 전액 선납 금액을 8,760시간으로 나눈 값. 버지니아 2xlarge 선납액은 r6g 4,958달러, r7g 7,070달러, r8g 6,097달러 |
| r9g RI 부재 | 버지니아, 오하이오, 오레곤, 프랑크푸르트의 RDS 가격표에 온디맨드 항목만 있음 |
| I/O-Optimized | 인스턴스 온디맨드 요금이 30% 비싸고, RI는 정규화 단위를 30% 더 소비 |
| Aurora 9세대 성능 | AWS가 발표한 r8g 대비 성능 향상은 “최대 30%”, 가격 대비 성능 향상은 “최대 22%”. 엔진, 버전, 워크로드에 따라 다름. 가격 대비 성능 향상에 온디맨드 가격 차이 0.5%를 적용하면 처리량 증가율은 약 23%로, Qiita 실측의 하한인 23~25%와 비슷함 |
| 세대별 처리량 | RDS PostgreSQL 17.10, m6g~m9g xlarge, Sysbench OLTP 읽기·쓰기, 100스레드 30분, 5회 중앙값. 데이터가 모두 메모리에 들어가고 CPU가 포화된 조건. QPS 27,816 / 32,529 / 47,177 / 61,495. Aurora 측정값이 아님 |
| m과 r의 차이 | Spare Cores의 2xlarge PassMark 데이터베이스 연산 점수에서 같은 세대의 m과 r은 2% 이내로 비슷함 |
| Aurora r 계열 처리량 | Aurora PostgreSQL 15.10, I/O-Optimized, HammerDB. r6g.2xlarge 119,104 NOPM, r8g.2xlarge 178,950 NOPM. 16xlarge에서는 30% 증가 |
| 메모리 대역폭 | Spare Cores의 EC2 r6g~r9g 2xlarge 측정. LMbench `bw_mem` 읽기, 256MB 블록. 다른 도구인 membench에서는 124 / 169 / 142 / 162GB/s로 8세대와 9세대의 순서가 바뀜. 어느 쪽도 처리량 증가와 비례하지 않음 |
| 블록 크기별 대역폭 | r8g와 r9g 2xlarge의 `bw_mem` 읽기. 다른 도구인 membench의 DRAM 읽기는 142GB/s에서 162GB/s로 14% 높음 |
| 손익분기 단가 | r8g 1년 전액 선납 RI의 시간당 환산액에 (1 + 실제 처리량 증가율)을 곱한 값. 버지니아 0.696달러, 서울 0.839달러 기준. 서울 r9g 가격은 아직 없음 |
| Aurora r8g·r9g 실측 | Qiita asahide, 2026-11-16. Aurora PostgreSQL 18.6, I/O-Optimized, db.r8g.xlarge와 db.r9g.xlarge 한 대씩, us-east-1, pgbench 3회 평균. 메모리 내 데이터 약 14.6GiB, 메모리 초과 데이터 약 73GiB. Performance Insights는 꺼져 있어 대기 이벤트 내역이 없음 |
| 건당 비용 계산 | 버지니아 2xlarge의 r9g DB SP 단가와 r8g 1년 전액 선납 RI 단가의 비율 1.275를 (1 + 처리량 증가율)로 나눠 건당 비용 비율을 계산. I/O-Optimized에서도 두 약정의 단가 비율은 같음 |
| 네트워크 대역폭 | EC2 r 계열의 기본·버스트 대역폭. Aurora에서도 같은지는 AWS 블로그의 db.r6g.2xlarge(2.5/10Gbps)와 db.r8gd.2xlarge(3.75/15Gbps)로만 확인됨 |
| 스토리지 읽기 환산 | `ReadIOPS` 약 22,100회와 28,400회에 페이지 크기 8KB를 곱한 계산값. 실제 전송량에는 프로토콜 부가 정보가 더해짐 |
| Optimized Reads 측정 | AWS, Aurora PostgreSQL 15.4, sysbench, 데이터 1TB, 메모리 256GiB. 지연은 초당 1,200건 고정 부하에서 측정. 별도로 측정한 최대 처리량은 r6g.8xlarge 1,732 TPS, r6gd.8xlarge 4,594 TPS |
| 서울 출시 간격 | 서울과 버지니아 RDS 가격표의 과거 버전에서 r8g 항목이 처음 실린 시점 |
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
- [Qiita, Aurora PostgreSQL의 R9g와 R8g 작업별 실측](https://qiita.com/asahide/items/e20d12020dcfa0973d4f)
- [Spare Cores, AWS Graviton5 Benchmarks](https://sparecores.com/article/aws-graviton5-benchmarks)
- [Franck Pachot, Amazon Aurora PostgreSQL shared buffers and cache](https://dev.to/aws-heroes/amazon-aurora-and-postgresql-buffer-cache-n67)
- [IO:XactSync 대기 이벤트](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/apg-waits.xactsync.html)
- [Aurora의 CloudWatch 지표](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.AuroraMonitoring.Metrics.html)
- [Aurora의 DB 인스턴스 클래스별 하드웨어 사양](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.DBInstanceClass.Summary.html)
- [EC2 메모리 최적화 인스턴스 사양](https://docs.aws.amazon.com/ec2/latest/instancetypes/mo.html)
- [CloudWatch 지표로 Aurora MySQL 인스턴스 사용량 평가](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraMySQL.BestPractices.CW.html)
- [Aurora PostgreSQL Optimized Reads on R8gd](https://aws.amazon.com/blogs/database/improve-aurora-postgresql-throughput-by-up-to-165-and-price-performance-ratio-by-up-to-120-using-optimized-reads-on-aws-graviton4-based-r8gd-instances/)
- [Aurora Optimized Reads 출시 글의 측정](https://aws.amazon.com/blogs/database/new-amazon-aurora-optimized-reads-for-aurora-postgresql-with-up-to-8x-query-latency-improvement-for-i-o-intensive-applications/)
- [Aurora Optimized Reads](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.optimized.reads.html)
