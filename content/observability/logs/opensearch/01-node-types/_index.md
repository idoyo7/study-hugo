---
title: "01 Amazon OpenSearch Service hot·warm 인스턴스의 저장 방식과 선택 기준"
linkTitle: "01 hot·warm 인스턴스 선택"
description: "Amazon OpenSearch Service hot·warm 노드의 역할과 저장 방식, OR·OM·OI 최적화 인스턴스의 특징, UltraWarm과 쓰기 가능한 OI2 warm의 차이"
date: 2026-12-13
lastmod: 2026-12-13
weight: 1
url: "/logging/opensearch/01-node-types/"
---

# 01 Amazon OpenSearch Service hot·warm 인스턴스의 저장 방식과 선택 기준

로그는 적재 직후에 쓰기와 검색이 집중되고, 시간이 지나면 가끔 조회하는 데이터가 됩니다. Amazon OpenSearch Service는 이런 사용 패턴에 맞춰 데이터 노드를 hot과 warm으로 나눕니다. 이 글은 노드별 저장 방식과 기능을 비교합니다. 인스턴스별로 맡을 수 있는 로그 양과 요금은 [아키텍처와 용량 계산]({{< relref "/observability/logs/opensearch/03-sizing-architecture/index.md" >}})에서 다룹니다.

2026-12-10 요금표 기준으로 서울 리전에는 OI2가 없어 warm 노드로 UltraWarm만 고를 수 있습니다.

## 하위 문서

- [01-1 OR·OM·OI 인스턴스와 일반 EC2+EBS의 차이]({{< relref "/observability/logs/opensearch/01-node-types/01-optimized-instances/index.md" >}})
- [01-2 UltraWarm 인스턴스와 일반 EC2+EBS의 차이]({{< relref "/observability/logs/opensearch/01-node-types/02-ultrawarm/index.md" >}})

## 계층별 노드 역할

| 노드 | 하는 일 | 데이터 위치 | 고를 수 있는 인스턴스 |
|---|---|---|---|
| 전용 마스터 | 클러스터 상태와 샤드 배치 관리. 데이터·적재 요청은 맡지 않음 | 없음 | 일반 인스턴스. 운영 도메인은 3대 권장 |
| hot | 적재, 최근 로그 검색, 집계 | EBS 또는 로컬 NVMe. 최적화형은 S3에도 저장 | 범용·메모리형, I 계열, OR1·OR2·OM2·OI2 |
| warm | 오래된 로그 검색 | 원본은 S3, 로컬은 캐시 | UltraWarm 또는 OI2 |
| cold | 검색하지 않는 데이터 보관 | S3. 노드에서 분리 | 전용 노드 없음. 조회 시 UltraWarm에 연결 |

UltraWarm을 사용하려면 전용 마스터가 필요합니다. cold는 UltraWarm을 켠 도메인에서만 사용할 수 있습니다.

## hot 노드의 저장 방식

{{< flow src="_flow/1-hot-저장-위치.json" />}}

| 방식 | 인스턴스 예 | 용량을 늘리는 방법 | 장점 | 감안할 점 |
|---|---|---|---|---|
| 일반 인스턴스 + EBS | m8g, r8g, r7g, r7i | 볼륨 크기를 별도로 조절 | CPU·메모리와 저장 용량을 따로 결정 | 볼륨 요금 별도. IOPS·처리량은 볼륨과 인스턴스 한도에 제한됨 |
| 로컬 NVMe | i8g, i8ge, i7i, i4i, r8gd | 노드 추가 또는 크기 변경 | 짧은 디스크 지연. 스토리지는 인스턴스 요금에 포함 | EBS 연결 불가. 용량을 늘리면 CPU·메모리도 함께 늘어남 |
| OpenSearch 최적화형 | OR1, OR2, OM2, OI2 | OR·OM은 EBS, OI2는 노드 추가 | S3 사본으로 자동 복구. 레플리카는 색인을 반복하지 않음 | 새로 고침 간격 10초 이상. 일반 인스턴스로 복귀 불가 |

### EBS형 인스턴스

CPU·메모리와 별개로 저장 용량을 정하려면 EBS형부터 검토합니다. 가벼운 로그 적재에는 메모리와 vCPU 비율이 4:1인 M 계열을, 집계와 검색이 많은 도메인에는 8:1인 R 계열을 먼저 시험해 볼 만합니다.

Graviton 3·4의 EBS형과 C7i·M7i·R7i는 gp3만 지원합니다. r8g의 2xlarge 기준 gp3 최대 용량은 6TiB입니다.

### 로컬 NVMe형 인스턴스

적재와 병합으로 디스크를 계속 읽고 쓰는 도메인에는 I 계열이 맞습니다. 같은 8 vCPU·64GiB라도 i8g의 저장 용량은 1,875GB, i8ge는 5,000GB입니다. r8gd는 474GB로, 용량보다 메모리가 중요한 작업에 가깝습니다.

노드가 사라지면 로컬 디스크의 데이터도 사라집니다. 다른 노드에 사본을 남기도록 레플리카를 1개 이상 둡니다.

## OR·OM·OI 최적화 인스턴스

OR1, OR2, OM2, OI2는 데이터를 로컬 디스크에 기록하면서 S3에도 동기로 복사합니다. 일반 인스턴스는 프라이머리와 레플리카가 각각 문서를 색인합니다. 최적화형에서는 프라이머리만 색인하고, 레플리카는 S3에서 완성된 세그먼트를 받습니다. 레플리카의 색인에 쓰던 CPU를 줄여 로그 적재량이 많을 때 유리합니다.

| 제품군 | vCPU:메모리(GiB) | 로컬 저장 | 크기 | AWS가 밝힌 색인 처리량 | 서울 리전 |
|---|---|---|---|---|---|
| OR1 | 1:8 | EBS(gp3·io1) | medium~16xlarge | 처리량 비교의 기준 | 있음 |
| OR2 | 1:8 | EBS(gp3·io1) | medium~16xlarge | OR1보다 최대 26%, R7g보다 최대 70% 높음 | 있음 |
| OM2 | 1:4 | EBS(gp3·io1) | large~16xlarge | OR1보다 최대 15%, M7g보다 최대 66% 높음 | 있음 |
| OI2 | 1:8 | 로컬 NVMe | large~24xlarge | OR2보다 최대 9%, I8g보다 최대 33% 높음 | **없음** |

표의 처리량은 모두 AWS 내부 벤치마크에서 나온 최댓값입니다. 발표문에는 시험에 사용한 인스턴스 크기와 워크로드가 없습니다.

단순 적재가 대부분이면 OR2보다 시간당 요금이 낮은 OM2를 먼저 시험합니다. 집계와 동시 검색으로 힙을 많이 쓴다면 OR2부터 시험합니다. OI2의 로컬 용량은 24xlarge에서 22.5TB입니다.

레플리카를 두지 않은 상태에서 노드가 죽으면 데이터는 S3에서 복구됩니다. 복구가 끝날 때까지 해당 샤드를 검색하거나 쓸 수는 없습니다.

도입하거나 전환하기 전에 다음 조건을 확인합니다.

- 새 도메인은 OpenSearch 2.11 이상, 기존 도메인은 2.15 이상 필요
- 저장 데이터 암호화 필수. 전용 마스터를 사용하면 Graviton 인스턴스 필요
- 인덱스 새로 고침 간격은 10초 이상. 그만큼 검색 반영 지연
- 레플리카는 프라이머리보다 몇 초 늦을 수 있음. 지연은 `ReplicationLagMaxTime`으로 확인
- 일반 인스턴스로 복귀 불가. 전환 전 별도 도메인에서 시험

## UltraWarm 노드

UltraWarm은 S3의 인덱스를 로컬 캐시로 읽는 노드입니다. 인덱스는 읽기 전용이며, 검색 API와 Dashboards는 hot에서 쓰던 대로 사용합니다.

| 항목 | ultrawarm1.medium | ultrawarm1.large |
|---|---|---|
| vCPU | 2 | 16 |
| 메모리 | 15.25GiB | 122GiB |
| 다룰 수 있는 S3 용량 | 1.5TiB | 20TiB |
| 예약 인스턴스 | 없음 | 없음 |

노드 요금 외에 실제 S3 저장량에 따른 관리형 스토리지 요금이 붙습니다.

S3가 내구성을 맡으므로 저장 용량은 프라이머리 크기만 계산합니다. AWS 예시에서는 프라이머리가 20GiB이고 레플리카가 1개인 인덱스가 hot에서 약 58GiB, UltraWarm에서 20GiB를 씁니다.

저장 용량보다 CPU가 먼저 부족해질 수도 있습니다. medium 두 대는 50GiB 샤드를 약 62개 담을 수 있지만 vCPU는 총 4개입니다. 샤드 네 개만 검색하는 쿼리는 빨라도 전체 샤드를 훑는 쿼리는 느려질 수 있습니다. 노드 수는 `WarmCPUUtilization`과 `WarmJVMMemoryPressure`를 함께 살펴 정합니다.

### hot에서 UltraWarm으로 옮길 때의 부담

기본 설정에서는 force merge로 세그먼트를 하나로 합친 뒤 인덱스를 UltraWarm으로 옮깁니다. force merge는 hot 노드의 CPU와 디스크를 사용합니다. 인덱스는 한 번에 하나씩 이동하며, 대기열에는 200개까지 들어갑니다. 이동 중에도 검색할 수 있습니다.

ISM 정책의 기간은 늦게 들어오는 로그가 멈춘 뒤 인덱스를 옮기도록 정합니다. UltraWarm으로 옮긴 인덱스에 로그를 더 쓰려면 hot으로 되돌려야 하기 때문입니다.

## 쓰기 가능한 OI2 warm 노드

AWS는 2025년 12월 OI2를 warm 노드로 쓰는 구성을 추가했습니다.

{{< flow src="_flow/2-warm-쓰기-경로.json" />}}

| 비교 | UltraWarm | OI2 warm |
|---|---|---|
| 쓰기 | 불가 | 가능 |
| 엔진 버전 | Elasticsearch 6.8 이상, OpenSearch 전 버전 | OpenSearch 3.3 이상 |
| hot 노드 조건 | T2·T3 외 | OR1·OR2·OM2·OI2 |
| 노드 크기 | medium, large | large~8xlarge |
| 이동 방식 | force merge와 스냅샷 뒤 샤드 이동 | 샤드 이동. force merge 없음 |
| cold 계층 | 지원 | 미지원 |
| 예약 인스턴스 | 없음 | 있음 |
| 서울 리전 | 있음 | **없음** |

UltraWarm을 이미 켠 도메인에는 OI2 warm을 사용할 수 없습니다. 두 방식을 한 도메인에서 함께 쓰는 것도 불가능합니다.

OI2 warm은 로컬 NVMe의 80%를 캐시에 할당하며, 캐시 용량의 다섯 배까지 S3 데이터를 다룹니다.

| 크기 | vCPU / 메모리 | 로컬 NVMe | 캐시 | 다룰 수 있는 warm 용량 |
|---|---|---|---|---|
| oi2.large | 2 / 16GiB | 468GB | 375GB | 1,875GB |
| oi2.xlarge | 4 / 32GiB | 937GB | 750GB | 3,750GB |
| oi2.2xlarge | 8 / 64GiB | 1,875GB | 1,500GB | 7,500GB |
| oi2.4xlarge | 16 / 128GiB | 3,750GB | 3,000GB | 15,000GB |
| oi2.8xlarge | 32 / 256GiB | 7,500GB | 6,000GB | 30,000GB |

## 인스턴스 종합표

노드 한 대 기준입니다. `맡을 수 있는 원본`은 디스크를 가득 채웠을 때의 값이며, hot은 레플리카 1개를 포함합니다.

| 용도 | 인스턴스 | 디스크 종류 | vCPU / 메모리 | 최대 저장 용량 | 맡을 수 있는 원본 | 월 요금 | 비고 |
|---|---|---|---|---|---|---|---|
| hot | m8g.2xlarge | EBS 볼륨(gp3) | 8 / 32GiB | 3TiB | 1.03TiB | $962 |  |
| hot | r8g.2xlarge | EBS 볼륨(gp3) | 8 / 64GiB | 6TiB | 2.07TiB | $1,544 |  |
| hot | om2.2xlarge | EBS 볼륨(gp3) + S3 사본 | 8 / 32GiB | 3TiB | 1.03TiB | $975 | S3 요금 별도 |
| hot | or2.2xlarge | EBS 볼륨(gp3) + S3 사본 | 8 / 64GiB | 6TiB | 2.07TiB | $1,560 | S3 요금 별도 |
| hot | r8gd.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 0.43TiB | 0.15TiB | $856 |  |
| hot | i7i.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 1.71TiB | 0.59TiB | $1,034 |  |
| hot | i8g.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 1.71TiB | 0.59TiB | $940 |  |
| hot | i8g.4xlarge | 로컬 디스크(NVMe) | 16 / 128GiB | 3.41TiB | 1.18TiB | $1,881 |  |
| hot | i8ge.2xlarge | 로컬 디스크(NVMe) | 8 / 64GiB | 4.55TiB | 1.57TiB | $1,305 |  |
| hot | i8ge.3xlarge | 로컬 디스크(NVMe) | 12 / 96GiB | 6.82TiB | 2.35TiB | $1,957 |  |
| warm | ultrawarm1.medium | S3 + 로컬 캐시 | 2 / 15.25GiB | 1.5TiB | 1.36TiB | $204 | S3 요금 별도 |
| warm | ultrawarm1.large | S3 + 로컬 캐시 | 16 / 122GiB | 20TiB | 18.2TiB | $2,295 | S3 요금 별도 |
| warm | oi2.2xlarge | S3 + 로컬 캐시 | 8 / 64GiB | 6.8TiB | 6.2TiB | $1,001 | S3 요금 별도. 서울 리전 미출시. 도쿄 요금 |
| warm | oi2.8xlarge | S3 + 로컬 캐시 | 32 / 256GiB | 27.3TiB | 24.8TiB | $4,003 | S3 요금 별도. 서울 리전 미출시. 도쿄 요금 |

EBS 볼륨을 쓰는 인스턴스의 월 요금에는 최대 용량의 gp3 요금이 들어 있습니다. OI2는 hot으로도 쓸 수 있습니다. 하루 로그 양과 저장 기간으로 노드 수를 구하는 과정은 [아키텍처와 용량 계산]({{< relref "/observability/logs/opensearch/03-sizing-architecture/index.md" >}})에 있습니다.

> 참고: 2026년 12월 기준입니다. 리전 출시 여부와 요금은 2026-12-10 AWS 요금표에서 확인했으며, 비고에 따로 적지 않은 인스턴스는 서울 리전 온디맨드 요금입니다.

## 선택 조건

| 상황 | 먼저 시험할 구성 |
|---|---|
| CPU와 별개로 저장 용량 조절 필요 | r8g 또는 m8g + gp3 |
| 디스크 지연이 병목이며 노드 용량을 채워 씀 | i8g. 용량 비중이 크면 i8ge |
| 적재가 많고 검색 반영의 10초 지연을 허용 | OM2 + gp3. 메모리가 모자라면 OR2 |
| 서울에서 변경 없는 로그를 장기간 검색 | hot + UltraWarm |
| 오래된 인덱스에도 쓰기 필요 | 서울은 hot 보존 기간 연장. OI2 제공 리전은 OI2 warm |
| 검색이 거의 없고 보관이 목적 | UltraWarm + cold |

색인과 검색 성능은 인스턴스 세대만 바뀌어도 달라집니다. 실제 로그와 쿼리로 시험한 뒤 구성을 정합니다.

{{% details title="근거와 계산 조건" closed="true" %}}

| 항목 | 확인한 내용 |
|---|---|
| 요금과 제공 여부 | AWS 공개 가격표 `AmazonES`의 2026-12-10 발행본. 서울 `ap-northeast-2`에는 `oi2.*.search` 항목이 없고 도쿄 `ap-northeast-1`에는 있음 |
| OI2 크기 | 지원 인스턴스 문서에는 32xlarge도 있으나 발표문과 가격표는 24xlarge까지 표기 |
| 새로 고침 간격 | 개발자 가이드는 최적화형에서 10초 이상으로 명시. AWS 블로그는 쓰기 가능한 warm의 조건을 5초 이상으로 명시 |
| UltraWarm 캐시 크기 | 개발자 가이드와 요금 페이지에 값이 없음 |
| 성능 수치 | AWS 발표문에 실린 내부 벤치마크. 직접 시험한 값은 없음 |

{{% /details %}}

## 참고 자료

- [지원 인스턴스 종류](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/supported-instance-types.html)
- [OpenSearch 최적화 인스턴스](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/or1.html)
- [UltraWarm 스토리지](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/ultrawarm.html)
- [멀티 티어 스토리지](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/multi-tier-storage.html)
- [cold 스토리지](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/cold-storage.html)
- [할당량과 노드별 최대 용량](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/limits.html)
- [OR2·OM2 발표](https://aws.amazon.com/about-aws/whats-new/2025/03/aws-or2-om2-instances-opensearch-service/)
- [OI2 발표](https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-opensearch-service-oi2-instances/)
- [쓰기 가능한 warm 발표](https://aws.amazon.com/about-aws/whats-new/2025/12/writeable-warm-tier-opensearch-optimized-instances/)
- [OR1의 저장과 복제 구조](https://aws.amazon.com/blogs/big-data/amazon-opensearch-service-under-the-hood-opensearch-optimized-instancesor1/)
- [Amazon OpenSearch Service 요금](https://aws.amazon.com/opensearch-service/pricing/)