---
title: "03 하루 1TiB 로그로 계산하는 OpenSearch 아키텍처와 인스턴스 커버리지"
linkTitle: "03 아키텍처와 용량 계산"
description: "하루 원본 로그 1TiB, hot 14일, warm 100일을 기준으로 수집부터 전용 마스터까지 노드 수와 서울 리전 월 요금을 계산한다. 저장·검색 기간에 따른 구성과 인스턴스 한 대가 맡는 로그 양을 살핀다."
date: 2026-12-13
lastmod: 2026-12-13
weight: 3
url: "/logging/opensearch/03-sizing-architecture/"
---

# 03 하루 1TiB 로그로 계산하는 OpenSearch 아키텍처와 인스턴스 커버리지

## 하루 로그 양과 저장·검색 기간

| 항목 | hot | warm | 합계 |
|---|---|---|---|
| 하루 원본 로그 | 1TiB | hot에서 이동 | 1TiB |
| 저장 기간 | 14일 | 100일 | 114일 |
| 검색되는 로그 | 들어온 지 0~14일 | 들어온 지 15~114일 | 최근 114일 전체 |
| 검색 특성 | 빠름. 잦은 검색과 집계용 | 캐시에 없으면 S3에서 읽으므로 느림 | 같은 Dashboards에서 함께 검색 |
| 쓰기 | 가능 | 불가 | 늦게 도착한 로그는 14일 안에만 추가 |
| 원본 로그 합계 | 1TiB × 14일 = 14TiB | 1TiB × 100일 = 100TiB | 114TiB |
| 저장하면서 늘어나는 배수 | 2.9배. 사본 1개(×2), 색인과 디스크 예약 공간(×1.45) | 1.1배. 색인만 반영. S3라서 사본 불필요 | |
| 필요한 용량 | 40.6TiB | 110TiB | |

같은 로그가 hot에서 warm으로 이동합니다. hot에 14일 보관한 뒤 warm으로 옮기므로 두 계층에 겹쳐 저장하지 않습니다. 114일이 지나면 ISM 정책으로 삭제합니다. 더 오래 남길 로그는 cold로 옮기며, 검색하려면 warm에 다시 붙여야 합니다.

로그 양과 기간은 예시 값이며, 요금은 2026-12-10 서울 리전 온디맨드 기준입니다.

노드의 동작은 [hot·warm 인스턴스 선택]({{< relref "/observability/logs/opensearch/01-node-types/index.md" >}})을, 수집 경로의 기능은 [수집 경로와 보존 설계]({{< relref "/observability/logs/opensearch/02-ingestion-and-retention/index.md" >}})를 참고하면 됩니다.

## 하루 로그 양에 따른 전체 규모

저장 기간이 hot 14일, warm 100일로 같으면 노드 수와 월 요금은 하루 로그 양에 거의 비례합니다.

| 하루 원본 로그 | hot(i8ge.2xlarge) | warm(ultrawarm1.large) | 검색되는 기간 | 월 요금 |
|---|---|---|---|---|
| 0.5TiB | 5대 | 3대 | 114일 | $16,021 |
| 1TiB | 10대 | 6대 | 114일 | $31,613 |
| 2TiB | 20대 | 12대 | 114일 | $63,194 |

## 하루 1TiB의 전체 구성

{{< flow src="_flow/1-전체-구성.json" />}}

| 단계 | 구성 | 월 요금 |
|---|---|---|
| 수집 | Firehose, 레코드 5KB, VPC 전달 | $1,461 |
| hot | i8ge.2xlarge 10대 | $13,049 |
| warm 노드 | ultrawarm1.large 6대 | $13,771 |
| warm 저장 | S3 110TiB | $2,929 |
| 전용 마스터 | m8g.large 3대 | $403 |
| 합계 | | **$31,613** |

## 1단계 수집

하루 1TiB를 받으려면 평균 초당 12.1MiB를 처리해야 합니다. 서울 리전 Firehose Direct PUT의 기본 한도는 스트림당 초당 1MiB이므로 먼저 한도 상향을 신청해야 합니다. 신청할 한도는 피크 유입량에 맞춥니다.

OSI 요금은 OCU 하나가 AWS가 제시한 최대치인 초당 2MiB를 처리할 때의 값입니다. 변환이 많거나 유입이 몰리면 필요한 OCU가 늘어납니다.

| 구성 | 계산 기준 | 월 요금 |
|---|---|---|
| Firehose, 레코드 5KB | 수집 $1,121 + VPC 전달 $340 | $1,461 |
| Firehose, 레코드 1KB | 5KB로 올려 과금. 수집 $5,606 + VPC 전달 $340 | $5,946 |
| OSI, 평균 유입 | 7 OCU | $1,359 |
| OSI, 평균 유입 + 영구 버퍼 | 14 OCU | $2,719 |

레코드가 5KB에 가까우면 Firehose와 OSI의 요금이 비슷합니다. 1KB 안팎이면 OSI가 더 쌉니다.

## 2단계 hot

hot 용량에는 원본과 레플리카, 색인과 디스크 예약 공간을 반영합니다. 원본 1TiB에 레플리카 1개를 두면 AWS 간이 공식에 따라 `1 × 2 × 1.45 = 2.9TiB`가 필요합니다. 여기에 저장 일수를 곱하면 필요한 용량이 나옵니다. 표의 대수는 디스크를 90%까지만 채우는 기준이며, r8g와 or2에는 노드마다 gp3를 최대 3TiB 붙입니다.

| hot 저장 기간 | 필요한 용량 | i8ge.2xlarge | r8g.2xlarge + gp3 | or2.2xlarge + gp3 |
|---|---|---|---|---|
| 7일 | 20.3TiB | 5대, $6,524 | 8대, $8,726 | 8대, $8,857 + S3 |
| 14일 | 40.6TiB | 10대, $13,049 | 16대, $17,451 | 16대, $17,713 + S3 |
| 30일 | 87TiB | 22대, $28,708 | 33대, $36,510 | 33대, $37,050 + S3 |

하루치 1.1TiB를 40GiB 안팎의 샤드로 나누면 프라이머리가 28개입니다. 레플리카를 포함한 14일 치 샤드는 784개이며, 10대에 고르게 배치하면 노드당 약 78개를 맡습니다.

용량 계산 뒤에는 피크 적재와 검색을 함께 실행해 CPU를 확인해야 합니다. 노드 장애로 샤드를 옮길 때 필요한 공간도 따로 살펴야 합니다.

### hot 기간에 따른 비용

총 저장 기간이 114일로 같아도 hot이 길수록 월 요금이 올라갑니다.

| hot | warm | hot 노드 | warm 노드 | 월 요금 |
|---|---|---|---|---|
| 7일 | 107일 | 5대 | 7대 | $27,588 |
| 14일 | 100일 | 10대 | 6대 | $31,613 |
| 30일 | 84일 | 22대 | 5대 | $44,508 |

지난주와 이번 주를 자주 비교한다면 두 주의 로그가 모두 hot에 있는 14일이 맞습니다. 최근 며칠만 자주 검색한다면 hot을 7일로 줄여 비용을 낮출 수 있습니다.

## 3단계 warm

UltraWarm 용량은 프라이머리만 계산합니다. 하루치 1.1TiB에 warm 저장 일수를 곱해 구합니다.

| warm 저장 기간 | hot 14일을 더한 검색 기간 | 프라이머리 | ultrawarm1.large | 노드 요금 | S3 저장 요금 |
|---|---|---|---|---|---|
| 30일 | 44일 | 33TiB | 2대 | $4,590 | $879 |
| 60일 | 74일 | 66TiB | 4대 | $9,180 | $1,757 |
| 100일 | 114일 | 110TiB | 6대 | $13,771 | $2,929 |

100일 치 용량을 large 한 대의 20TiB로 나누면 5.5대분입니다. 6대를 쓰면 10TiB가 여유로 남습니다.

검색 기간에 따라 처리할 샤드 수도 달라집니다. 하루 검색에는 샤드 28개를 읽지만, 100일 전체를 검색하면 프라이머리 샤드 2,800개를 처리해야 합니다. 6대의 vCPU는 모두 96개입니다. 긴 기간을 자주 검색한다면 저장 공간이 남아도 노드를 늘려야 할 수 있습니다.

## 4단계 전용 마스터

이 구성의 데이터 노드는 hot 10대와 warm 6대이며, 샤드는 각각 784개와 2,800개입니다. OpenSearch 2.17 이상에서는 8GB 마스터의 권장 범위가 노드 30대, 샤드 15,000개까지입니다. 이 범위에 들어가므로 m8g.large 3대로 시작할 수 있습니다.

2.15 이하에서는 8GB 마스터의 권장 범위가 노드 10대까지여서 한 단계 큰 m8g.xlarge를 씁니다. 하루 2TiB 구성도 노드가 32대이므로 m8g.xlarge가 필요합니다.

## 인스턴스별 커버리지

노드 한 대가 맡을 수 있는 원본 로그 양입니다. hot은 레플리카 1개와 계수 1.45, warm은 색인 오버헤드 10%를 반영한 값입니다. 디스크를 가득 채운 기준이므로 실제 구성에서는 여유 공간을 뺍니다.

### hot용 인스턴스

| 인스턴스 | 디스크 종류 | vCPU / 메모리 | 최대 저장 용량 | 맡을 수 있는 원본 | 월 요금 | 비고 |
|---|---|---|---|---|---|---|
| m8g.2xlarge | EBS 볼륨(gp3) | 8 / 32GiB | 3TiB | 1.03TiB | $962 | |
| r8g.2xlarge | EBS 볼륨(gp3) | 8 / 64GiB | 6TiB | 2.07TiB | $1,544 | |
| om2.2xlarge | EBS 볼륨(gp3) + S3 사본 | 8 / 32GiB | 3TiB | 1.03TiB | $975 | S3 요금 별도 |
| or2.2xlarge | EBS 볼륨(gp3) + S3 사본 | 8 / 64GiB | 6TiB | 2.07TiB | $1,560 | S3 요금 별도 |
| r8gd.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 0.43TiB | 0.15TiB | $856 | |
| i7i.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 1.71TiB | 0.59TiB | $1,034 | |
| i8g.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 1.71TiB | 0.59TiB | $940 | |
| i8g.4xlarge | 로컬 디스크(NVMe) | 16 / 128GiB | 3.41TiB | 1.18TiB | $1,881 | |
| i8ge.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 4.55TiB | 1.57TiB | $1,305 | |

EBS 볼륨을 쓰는 인스턴스의 월 요금에는 최대 용량의 gp3 요금이 들어 있습니다. 로컬 디스크는 인스턴스 요금에 포함됩니다.

원본 1TiB당 요금이 가장 낮은 구성은 gp3를 가득 붙인 r8g입니다. 그만큼 vCPU 하나가 처리할 데이터도 많습니다. 적재와 검색이 많은 도메인이라면 표에서 후보를 좁힌 뒤 CPU 사용률을 확인해 대수를 정합니다.

### warm용 인스턴스

warm은 S3에 원본을 두고 로컬 디스크를 캐시로 씁니다. 최대 저장 용량은 노드 한 대가 다룰 수 있는 S3 용량입니다.

| 인스턴스 | vCPU / 메모리 | 최대 저장 용량 | 맡을 수 있는 원본 | 월 요금 | 비고 |
|---|---|---|---|---|---|
| ultrawarm1.medium | 2 / 15.25GiB | 1.5TiB | 1.36TiB | $204 | |
| ultrawarm1.large | 16 / 122GiB | 20TiB | 18.2TiB | $2,295 | |
| oi2.2xlarge | 8 / 64GiB | 6.8TiB | 6.2TiB | $1,001 | 서울 리전 미출시. 도쿄 요금 |
| oi2.8xlarge | 32 / 256GiB | 27.3TiB | 24.8TiB | $4,003 | 서울 리전 미출시. 도쿄 요금 |

S3 저장 요금은 모두 별도입니다. UltraWarm은 예약 인스턴스를 제공하지 않습니다. 도쿄의 OI2는 3년 예약 시 온디맨드의 절반 수준으로 요금이 내려갑니다. OI2는 hot으로도 쓸 수 있습니다.

> 참고: 두 표는 2026년 12월 기준입니다. 리전 출시 여부와 요금은 2026-12-10 AWS 요금표에서 확인했으며, 비고에 따로 적지 않은 인스턴스는 서울 리전 온디맨드 요금입니다.

## 조건 변화에 따른 구성

| 달라지는 조건 | 바꿀 곳 |
|---|---|
| 레코드가 1KB 안팎 | 수집을 OSI로 바꿔 다시 계산 |
| 적재 CPU가 부족함 | hot을 OR2로 시험. 검색 반영이 10초 이상 늦어지는 조건 확인 |
| 최근 며칠만 자주 검색 | hot을 7일로 줄이고 warm을 107일로 늘림 |
| 오래된 인덱스에도 쓰기가 필요 | 서울에서는 hot 보존 기간 연장 |
| 44일이 지난 로그는 거의 검색하지 않음 | warm을 30일로 줄이고 나머지는 cold로 이동 |

{{% details title="계산 조건과 근거" closed="true" %}}

| 항목 | 내용 |
|---|---|
| 월 요금 | 시간당 요금 × 730시간. 월 수집량은 1TiB × 730 ÷ 24. 전송, S3 요청, 세금, gp3 추가 IOPS·처리량 제외 |
| 수집 단가 | Firehose $0.036/GB, VPC 전달 $0.01/GB와 AZ당 $0.013/시간(AZ 3곳), OSI $0.266/OCU-시간 |
| 저장 단가 | gp3 $0.1391/GB-월, 관리형 스토리지 $0.026/GB-월. TiB는 1,024GB로 계산 |
| NVMe 용량 | 제품 표기 GB를 TiB로 환산. i8ge.2xlarge는 2,500GB 두 개 |
| gp3 최대 용량 | 개발자 가이드의 인스턴스별 EBS 할당량 |
| 여유 용량 | hot은 디스크의 90%, warm은 노드 용량의 95%까지만 채우는 기준 |
| 마스터 권장 범위 | 개발자 가이드의 전용 마스터 크기 표. 노드 수에 warm 포함 |
| 서울 제공 여부 | AWS 공개 가격표 `AmazonES` 2026-12-10 발행본의 `ap-northeast-2` 항목 |
| 검증 범위 | 공식 문서와 가격표로 계산한 값. 실제 클러스터로 시험하지 않음 |

{{% /details %}}

## 참고 자료

- [스토리지 용량 계산](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-storage.html)
- [할당량과 노드별 최대 용량](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/limits.html)
- [전용 마스터 크기](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/managedomains-dedicatedmasternodes.html)
- [샤드 수 선택](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-sharding.html)
- [UltraWarm 스토리지](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/ultrawarm.html)
- [OpenSearch Ingestion 확장과 OCU](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/ingestion-scaling.html)
- [Amazon OpenSearch Service 요금](https://aws.amazon.com/opensearch-service/pricing/)
- [Firehose 요금](https://aws.amazon.com/firehose/pricing/)