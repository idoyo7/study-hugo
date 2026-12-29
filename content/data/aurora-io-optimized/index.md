---
title: "Aurora I/O-Optimized 전환 — RI 갱신과 세대 교체 전후의 손익분기점"
linkTitle: "Aurora I/O-Optimized 전환"
description: "AWS가 전환 기준으로 제시한 I/O 비중 25%는 스토리지 요금 비중이 작을 때 잘 맞는다. 서울 리전 단가로 세대와 약정에 따라 전환 비용이 어떻게 달라지는지 계산하고, 쓰기 성능을 위해 전환하기 전에 확인할 지표를 짚는다."
date: 2026-12-29
lastmod: 2026-12-29
weight: 39
comments: false
url: "/aurora/02-io-optimized/"
---

# Aurora I/O-Optimized 전환 — RI 갱신과 세대 교체 전후의 손익분기점

> 가격은 2026-12-18에 발행한 RDS 가격표와 2026-12-23에 발행한 Database Savings Plans 가격표 기준입니다. 전환 기준과 성능 측정 결과의 출처는 2026-12-28자 AWS Database Blog 글과 Aurora 사용자 가이드입니다. 직접 실험한 결과는 없습니다. 세대와 약정별 비용은 [1편 Aurora Graviton 세대 선택]({{< relref "/data/aurora-graviton-generations/index.md" >}})에서 확인할 수 있습니다.

AWS는 I/O 요금이 전체 Aurora 비용의 25% 이상이면 Standard에서 I/O-Optimized로 전환을 검토하라고 권합니다.

그런데 I/O가 한 건도 늘지 않아도 이 기준을 넘을 수 있습니다. 예약 인스턴스(RI)를 사면 인스턴스 요금만 줄어 전체 비용에서 I/O 요금이 차지하는 비중이 커지기 때문입니다. 스토리지 요금이 큰 클러스터라면 25%를 넘고도 Standard가 더 쌀 수 있습니다.

## 25%가 손익분기점이 되는 조건

I/O-Optimized로 바꾸면 읽기·쓰기 I/O 요금이 사라집니다. 인스턴스 요금은 30% 오르고 스토리지 요금은 2.25배가 됩니다. 클러스터 단위로 전환하므로 writer와 모든 reader의 인스턴스 요금이 함께 오릅니다.

Standard에서 같은 기간에 낸 요금으로 비교하면 I/O-Optimized가 더 싼 조건은 다음과 같습니다.

`I/O 요금 > 인스턴스 요금 × 0.3 + 스토리지 요금 × 1.25`

RI를 쓴다면 전환 뒤에도 인스턴스 사용량 전체에 RI 할인을 받는다는 조건입니다. 서울 리전 r8g.2xlarge의 단가는 다음과 같습니다.

| 항목 | Standard | I/O-Optimized |
|---|---|---|
| 인스턴스 온디맨드(시간당) | 1.332달러 | 1.732달러 |
| 인스턴스 Database Savings Plans(DB SP, 시간당) | 1.066달러 | 1.386달러 |
| 스토리지(GB-월) | 0.12달러 | 0.27달러 |
| I/O(100만 건) | 0.24달러 | 없음 |

손익분기점을 비율로 계산할 때는 분모를 구분해야 합니다. I/O 비중은 전체 Aurora 비용을 기준으로 구합니다. 스토리지 비중을 구할 때는 인스턴스와 스토리지 요금만 더한 금액을 분모로 씁니다.

아래 그림에서 식으로 구한 손익분기점이 AWS의 25% 기준선에서 얼마나 떨어져 있는지 비교해 보겠습니다.

{{< lane src="_lane/1-스토리지-비중별-손익분기.json" />}}

계산상 25%가 손익분기점이 되는 스토리지 비중은 약 3.5%입니다. 막대가 기준선 오른쪽까지 뻗어 있다면 그 구간에서는 AWS의 검토 기준을 넘어도 Standard가 더 쌉니다.

AWS가 2023년 글에서 예로 든 클러스터는 한 달에 인스턴스 374.40달러, 스토리지 419.80달러, I/O 1,194달러를 썼습니다. 이 금액으로 계산하면 스토리지 비중은 53%이고 손익분기 I/O 비중은 45%입니다. 실제 I/O 비중은 60%로 손익분기점을 넘었습니다. AWS가 계산한 절감률은 28%입니다.

## RI를 더 살 때와 기존 약정을 유지할 때의 차이

RI와 DB SP는 인스턴스 요금만 할인합니다. 서울 r8g.2xlarge 한 대에서 스토리지 요금을 빼고 계산해 보면, Standard에서 온디맨드로 쓸 때 20%였던 I/O 비중이 1년 전액 선납 RI를 적용하면 28%로 올라갑니다.

이때 전환 비용을 계산하려면 RI가 얼마나 더 필요한지 알아야 합니다. AWS는 크기가 다른 인스턴스에 RI를 얼마나 적용할 수 있는지 공통 척도인 정규화 단위로 나타냅니다. I/O-Optimized는 같은 크기의 Standard보다 정규화 단위를 30% 더 씁니다.

아래 그림에서 부하를 그대로 두고 약정별로 전환 전후의 시간당 총액을 비교해 보겠습니다.

{{< lane src="_lane/3-약정에-따라-바뀌는-선택.json" />}}

전환하면 온디맨드에서는 비용이 4% 늘지만 RI를 30% 더 사면 7% 줄어듭니다. 기존 RI만 쓰면 부족한 단위에 온디맨드 요금이 붙어 I/O-Optimized가 시간당 1.239달러로 Standard보다 비쌉니다. 같은 계열 안에서는 작은 크기의 RI를 사서 부족분을 채울 수 있습니다.

DB SP는 어느 구성에서나 인스턴스 요금을 20% 할인합니다. RI처럼 단위를 더 살 필요는 없습니다.

### 초당 I/O 횟수로 계산한 손익분기점

Standard는 버퍼 캐시에 없는 페이지를 스토리지에서 읽을 때마다 읽기 I/O 한 건을 청구합니다. 한 페이지는 Aurora MySQL에서 16KB, Aurora PostgreSQL에서 8KB입니다. 쓰기 I/O는 스토리지로 보내는 로그 레코드를 4KB 단위로 세며, 동시에 들어온 작은 레코드는 묶어서 보냅니다.

서울 r8g.2xlarge 한 대의 인스턴스 요금 인상분을 초당 평균 I/O 횟수로 환산하면 기존 RI만 쓸 때와 더 살 때의 차이가 드러납니다.

{{< lane src="_lane/2-약정별-손익분기-IO.json" />}}

기존 RI만 쓰면 인상분 전액을 온디맨드 단가로 내므로 온디맨드와 손익분기점이 같습니다. reader가 있다면 writer와 각 reader의 인상분에 해당하는 횟수를 더합니다. I/O 요금은 클러스터 볼륨에 한 번만 붙지만 인스턴스 요금은 대수만큼 오르기 때문입니다.

여기에 스토리지 요금 인상분도 더해야 합니다. 서울에서 스토리지를 100GB 쓴다면 평균 초당 24회, 1TiB라면 초당 244회의 I/O가 더 필요합니다.

## 세대 교체 뒤의 I/O 비중

앞서 RI를 적용한 클러스터에서 세대를 올려 같은 크기의 인스턴스로 트랜잭션을 30% 더 처리한다고 가정해 보겠습니다. 인스턴스 요금은 그대로이고 I/O 건수도 트랜잭션만큼 늘면 Standard의 I/O 비중은 28%에서 34%로 올라갑니다. 전환에 필요한 RI를 더 사면 I/O-Optimized가 14% 쌉니다.

새 세대에서 같은 부하를 더 작은 인스턴스로 처리해도 인스턴스 요금이 줄어 I/O 비중은 올라갑니다. 세대와 크기, 약정을 정한 뒤에 스토리지 구성을 다시 비교해야 하는 이유입니다.

버퍼 캐시보다 큰 데이터를 계속 읽는 DB에서는 I/O 요금이 인스턴스 요금을 크게 웃돌기도 합니다. [1편]({{< relref "/data/aurora-graviton-generations/index.md" >}})에서 인용한 Qiita 실측에서 r8g.xlarge 한 대는 스토리지에서 초당 약 22,000회를 읽었습니다. 이 부하가 Standard에서 계속된다고 보고 버지니아 단가로 환산하면 I/O 요금만 시간당 약 15.8달러입니다. 온디맨드 인스턴스 요금인 시간당 0.552달러의 29배입니다.

## AWS가 측정한 쓰기 성능 차이

I/O-Optimized로 바꾸면 쓰기 성능도 달라질 수 있습니다. AWS는 스토리지 구성만 다른 Aurora MySQL 클러스터를 쌍으로 만들어 비교했습니다. 측정 항목 중 리두 대기는 데이터 변경 내역을 담은 리두 로그를 스토리지에 기록할 때까지 기다리는 시간입니다.

| 측정 조건과 결과 | 임의의 한 행 갱신 | 삽입 전용과 쓰기 혼합 |
|---|---|---|
| 인스턴스와 엔진 버전 | db.r6g.8xlarge 3.10.5 | db.r6g.2xlarge 3.10.5, db.r8g.8xlarge 3.13.0 |
| 데이터와 캐시 | 약 620GB, 버퍼 풀보다 큼 | 100만 행 테이블 8개, 버퍼 캐시 적중률 100% |
| 스레드 수 | 8~2,040 | 8~128 |
| Standard 대비 I/O-Optimized 성능 | 모든 스레드 수에서 커밋 수 증가, 커밋 지연 감소 | 트랜잭션당 리두 대기와 p99 지연 감소, 처리량 증가 |

AWS는 개선 폭을 수치로 공개하지 않았고 읽기 위주 부하는 측정하지 않았습니다. 삽입 전용과 쓰기 혼합 실험에서는 db.r8g.8xlarge 쌍에서 두 구성의 성능 차이가 더 컸습니다. 두 쌍은 인스턴스 크기와 엔진 버전도 달라서 이 차이를 세대의 효과로 볼 수 없습니다. AWS도 개선 폭이 인스턴스 클래스와 엔진 버전에 따라 다르다고만 설명했습니다.

위 측정은 Aurora MySQL에 한정됩니다. 별도로 AWS는 Aurora PostgreSQL 17.4에서 I/O-Optimized의 쓰기 경로를 수정했다고 밝혔습니다. 1편의 커밋 지연 그림도 I/O-Optimized에서 엔진 버전을 올렸을 때의 결과입니다.

## 전환 전에 확인할 쓰기 병목

AWS는 청구서에서 I/O 비중을 확인한 뒤 성능 지표를 보라고 권합니다. 아래 그림에서 비용 조건을 충족한 클러스터에도 전환보다 먼저 할 일이 있는지 확인할 수 있습니다.

{{< flow src="_flow/4-전환-전-점검-순서.json" />}}

커밋 지연이 길어져도 원인이 스토리지에 있다고 단정하기는 어렵습니다. writer의 CPU가 한계에 이르거나 바이너리 로그를 기록하느라 커밋이 늦어질 때도 있기 때문입니다.

### Writer CPU와 바이너리 로그

AWS가 든 db.r6g.large 사례에서는 처리량이 더 늘지 않는데 커밋 지연만 길어졌습니다. 256스레드부터 CPU 사용률이 한계에 가까웠고 실제 병목은 CPU였습니다. 스토리지 구성을 바꿔도 CPU는 늘지 않으므로 이때는 인스턴스 크기나 세대를 먼저 조정합니다.

Aurora MySQL에서 바이너리 로그는 기본으로 꺼져 있습니다. 켜면 쓰기 I/O가 늘고 커밋 과정에 별도의 대기가 생깁니다. 지금 쓰지 않는다면 먼저 끕니다.

### 커밋 대기와 행 잠금의 구분

대기 이벤트는 DB 작업이 무엇을 기다리는지 알려 줍니다. 커밋이 스토리지 기록을 기다릴 때 나타나는 이벤트는 엔진마다 다릅니다.

| 엔진 | 커밋 대기 이벤트 |
|---|---|
| Aurora MySQL 3 | `wait/io/redo_log_flush` |
| Aurora MySQL 2 | `io/aurora_redo_log_flush` |
| Aurora PostgreSQL | `IO:XactSync` |

바쁜 DB에는 언제나 1위인 대기 이벤트가 있습니다. 커밋 대기가 1위라면 CPU에 여유가 있는지, 초당 커밋 수(`CommitThroughput`)와 평균 커밋 시간(`CommitLatency`)이 함께 늘어나는지 봅니다. AWS가 스토리지 병목의 신호로 든 경우는 CPU에 여유가 있는데도 두 지표가 거의 같은 속도로 올라갈 때입니다.

`BlockedTransactions`가 높은데 `CommitLatency`가 그대로라면 특정 행에 잠금이 몰리는지 확인합니다. 커밋 대기가 문제라면 여러 쓰기를 한 트랜잭션으로 묶을 수 있는지도 살펴봅니다. AWS 문서가 `io/redo_log_flush` 대기를 줄이기 위해 권하는 방법입니다.

읽기 위주로 부하가 걸리고 대부분의 요청을 버퍼 캐시에서 처리한다면 전환해도 성능 개선을 기대하기 어렵습니다. 인덱스가 없어 불필요한 I/O가 생길 때도 마찬가지입니다. 두 경우 모두 읽기 I/O를 줄이는 게 우선입니다. I/O-Optimized로 바꾸면 읽기 I/O 요금은 사라집니다.

## 전환 제약과 전후 비교

- Standard에서 I/O-Optimized로는 30일에 한 번만 전환할 수 있다. Standard로는 언제든 돌아갈 수 있다.
- NVMe 기반이 아닌 인스턴스 클래스와 Serverless v2는 재부팅 없이 전환할 수 있다. db.r6gd, db.r6id 같은 NVMe 기반 클래스는 어느 방향으로 바꿔도 엔진이 재시작된다.
- 지원 버전은 Aurora MySQL 3.03.1 이상과 8.4.7 이상, Aurora PostgreSQL 13.10, 14.7, 15.2, 16.1, 17.4, 18.3 이상이다.
- Global Database의 리전 간 복제 I/O 요금은 I/O-Optimized에서도 그대로 붙는다.

일주일 만에 Standard로 돌아오더라도 I/O-Optimized를 바로 다시 켤 수는 없습니다. 전환 전에 평소와 트래픽이 비슷한 일주일을 골라 `CommitLatency`와 대기 이벤트 1위를 기록해 두면 전환 뒤의 값과 비교할 수 있습니다.

전환 뒤 `VolumeWriteIOPs`가 늘었다는 사실만으로 성능이 나빠졌다고 판단하기는 어렵습니다. AWS 측정에서는 I/O-Optimized 클러스터가 트랜잭션을 더 많이 처리하면서 쓰기 I/O도 늘었습니다.

## 선택 기준

RI 갱신과 세대 교체가 겹치면 새 세대와 크기, 약정을 기준으로 Standard에서 낼 요금을 다시 계산합니다. RI를 더 살 계획이라면 추가 구매 비용을, 기존 RI만 쓴다면 부족분에 붙을 온디맨드 요금을 스토리지 인상분과 더합니다. 이 합계보다 절약할 I/O 요금이 크면 I/O-Optimized로 전환하는 편이 쌉니다.

커밋 지연을 줄이는 게 목적이라면 CPU 포화와 쓰지 않는 바이너리 로그부터 확인합니다. 여러 쓰기를 한 트랜잭션으로 묶을 수 있는지 검토한 뒤에도 스토리지 기록을 기다리느라 커밋이 늦어진다면 전환을 검토할 근거가 있습니다.

{{< details title="확인할 지표" closed="true" >}}

| 지표 | 위치 | 알 수 있는 것 |
|---|---|---|
| `VolumeReadIOPs`, `VolumeWriteIOPs` | CloudWatch | 클러스터 볼륨에서 과금된 I/O 횟수. 5분 구간의 합계 |
| `VolumeBytesUsed` | CloudWatch | 과금되는 스토리지 사용량 |
| `CommitLatency`, `CommitThroughput` | CloudWatch | 커밋 하나에 걸린 평균 시간과 초당 커밋 수 |
| `BufferCacheHitRatio` | CloudWatch | 버퍼 캐시에서 처리한 요청의 비율 |
| `BlockedTransactions` | CloudWatch | 잠금에 막힌 트랜잭션 수. Aurora MySQL |
| 대기 이벤트 | Database Insights | DB 부하에서 커밋 대기가 차지하는 비중 |

Cost Explorer는 한 리전의 Aurora 비용을 합쳐서 보여 줍니다. 클러스터별 I/O 요금은 비용 할당 태그나 비용 및 사용 보고서로 나눌 수 있습니다. `VolumeReadIOPs`와 `VolumeWriteIOPs`의 한 달 합계에 I/O 단가를 곱해 추정하는 방법도 있습니다.

AWS는 `CommitLatency` 경보의 임계값으로 평소 트래픽 2주간의 p99에 2~3배를 곱한 값을 권합니다. 경보는 개별 인스턴스 대신 WRITER 역할의 지표에 겁니다.

{{< /details >}}

{{< details title="근거와 계산 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| 서울 단가 | r8g.2xlarge 온디맨드 Standard 1.332달러, I/O-Optimized 1.732달러. 스토리지 0.12달러와 0.27달러. I/O 100만 건당 0.24달러. 버지니아는 스토리지 0.10달러와 0.225달러, I/O 0.20달러 |
| 약정 할인의 범위 | Database Savings Plans 가격표의 Aurora 항목은 인스턴스와 Serverless 사용량뿐이고 스토리지와 I/O 항목이 없음 |
| 손익분기 I/O 비중 | 스토리지 비중을 y로 놓을 때 (0.3 + 0.95y) ÷ (1.3 + 0.95y). 인스턴스 30%, 스토리지 2.25배 인상을 그대로 넣은 계산값 |
| RI 계산 | 1년 전액 선납 7,351달러를 8,760시간으로 나눈 0.839달러. I/O-Optimized는 정규화 단위를 30% 더 소비. 추가 구매가 없으면 모자란 단위에 온디맨드 요금 적용 |
| 손익분기 I/O 횟수 | 인스턴스 인상분의 한 달(730시간) 금액을 I/O 단가로 나눠 초당 평균으로 환산한 값 |
| I/O 비중 20% 예시 | 시간당 I/O 요금 0.333달러. 평균 초당 약 385회에 해당 |
| Qiita 읽기 환산 | `ReadIOPS` 약 22,000회에 버지니아 I/O 단가를 곱한 계산값. 과금되는 `VolumeReadIOPs`와 정확히 같지 않을 수 있음 |
| AWS 쓰기 성능 측정 | Aurora MySQL, 바이너리 로그 꺼짐. 두 번째 측정은 sysbench `oltp_insert`와 `oltp_write_only`, 3회 반복, writer CPU는 포화 전. 비용 측정이 아님 |
| CPU 포화 사례 | db.r6g.large Standard writer, `oltp_insert`, 스레드 수를 단계적으로 올린 측정 |
| AWS 비용 예시 | 2023-08 글. 버지니아 온디맨드 단가, db.r6g.large 2대, 스토리지 4.1TB, I/O 59억 7,400만 건 |

{{< /details >}}

## 참고 자료

- [Know when to switch Amazon Aurora MySQL-Compatible Edition to Aurora I/O-Optimized](https://aws.amazon.com/blogs/database/know-when-to-switch-amazon-aurora-mysql-compatible-edition-to-aurora-i-o-optimized/)
- [Estimate cost savings for the Amazon Aurora I/O-Optimized feature using Amazon CloudWatch](https://aws.amazon.com/blogs/database/estimate-cost-savings-for-the-amazon-aurora-i-o-optimized-feature-using-amazon-cloudwatch/)
- [Amazon Aurora storage](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.StorageReliability.html)
- [클러스터 스토리지 구성별 지원 리전과 엔진](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.Aurora_Fea_Regions_DB-eng.Feature.storage-type.html)
- [Reserved DB instances for Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/USER_WorkingWithReservedDBInstances.html)
- [Amazon Aurora FAQ](https://aws.amazon.com/rds/aurora/faqs/)
- [RDS 가격표 (서울)](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/ap-northeast-2/index.csv)
- [Database Savings Plans 요금](https://aws.amazon.com/savingsplans/database-pricing/)
- [Aurora MySQL io/redo_log_flush 대기 이벤트](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/ams-waits.io-redologflush.html)
- [Aurora PostgreSQL IO:XactSync 대기 이벤트](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/apg-waits.xactsync.html)
- [Aurora의 CloudWatch 지표](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.AuroraMonitoring.Metrics.html)
- [Aurora PostgreSQL on Graviton4-based R8g instances](https://aws.amazon.com/blogs/database/achieve-up-to-1-7-times-higher-write-throughput-and-1-38-times-better-price-performance-with-amazon-aurora-postgresql-on-aws-graviton4-based-r8g-instances)
- [Qiita, Aurora PostgreSQL의 R9g와 R8g 작업별 실측](https://qiita.com/asahide/items/e20d12020dcfa0973d4f)
- [rastalion.dev, Aurora MySQL의 I/O-Optimized 전환 기준](https://rastalion.dev/news/aurora-mysql-io-optimized-when-to-switch/)
