---
title: "01-2 UltraWarm 인스턴스와 일반 EC2+EBS의 차이"
linkTitle: "01-2 UltraWarm 인스턴스"
description: "UltraWarm의 S3 원본·로컬 캐시 동작과 일반 EC2+EBS 대비 용량·서울 요금 차이. 오래된 로그의 보관 비용을 줄이는 이유와 검색 지연, 소량 보관의 제약."
date: 2026-12-13
lastmod: 2026-12-13
weight: 2
url: "/logging/opensearch/01-node-types/02-ultrawarm/"
---

# 01-2 UltraWarm 인스턴스와 일반 EC2+EBS의 차이

UltraWarm은 쓰기가 끝난 로그를 오래 보관하며 가끔 검색할 때 일반 EC2+EBS보다 유리합니다. 원본 100TiB를 검색 가능한 상태로 보관하는 예시에서는 월 요금이 약 5분의 1입니다. 자주 조회하는 로그에는 검색이 더 빠른 hot이 낫습니다. 수정이 잦은 로그는 UltraWarm에 맞지 않으며, 보관량이 적으면 고정 요금 때문에 비용 이점이 줄어듭니다.

## 인스턴스 크기와 용량

UltraWarm은 OpenSearch Service의 warm 노드로만 제공되며 EC2에서 따로 생성할 수 없습니다.

| 항목 | ultrawarm1.medium | ultrawarm1.large |
|---|---|---|
| vCPU / 메모리 | 2 / 15.25GiB | 16 / 122GiB |
| 다룰 수 있는 S3 용량 | 1.5TiB | 20TiB |
| vCPU 하나가 맡는 용량 | 0.75TiB | 1.25TiB |
| 50GiB 샤드로 채울 때 | 약 30개 | 약 409개 |
| 서울 월 요금 | $204 | $2,295 |

warm 저장량이 17TiB 안팎을 넘으면 medium 여러 대보다 large 한 대의 요금이 낮습니다.

## 검색 경로와 캐시

warm으로 옮겨도 인덱스 이름과 API는 그대로입니다. Dashboards에서는 hot과 warm을 한 번에 조회할 수 있습니다.

{{< seq src="_seq/1-검색-경로.json" />}}

UltraWarm 노드는 S3에 있는 로그 원본에서 검색에 필요한 데이터를 가져와 로컬 캐시에 둡니다. 같은 기간을 다시 검색하면 캐시에서 바로 읽습니다. 이어서 쓸 데이터를 미리 읽기도 합니다.

## 일반 EC2+EBS와의 보관 비용 차이

| 비교 | 일반 인스턴스 + EBS | UltraWarm |
|---|---|---|
| 원본 위치 | 노드에 붙은 볼륨 | S3 |
| 레플리카 | 1개 이상 필요 | 필요 없음 |
| 디스크 예약 공간 | Linux 5%, 서비스 20% | 없음 |
| 20GiB 프라이머리의 실제 사용량 | 약 58GiB | 20GiB |
| 저장 요금 | 할당한 볼륨 전체 | 실제 저장한 만큼 |
| 서울 저장 단가 | gp3 GB당 월 $0.1391 | GB당 월 $0.026 |
| 노드 장애 | 레플리카로 이어서 서비스 | S3 원본은 유지. 다른 노드가 이어받음 |

같은 로그를 보관할 때 일반 인스턴스의 저장 요금은 UltraWarm의 10배를 넘습니다.

### 원본 100TiB의 월 보관 요금

하루 1TiB씩 쌓인 로그 100일 치를 검색 가능한 상태로 보관하는 경우입니다.

| 구성 | 필요한 용량 | 노드 | 월 요금 |
|---|---|---|---|
| r8g.2xlarge + gp3 6TiB | 290TiB | 54대 | $83,109 |
| i8ge.2xlarge(로컬 NVMe) | 290TiB | 71대 | $92,647 |
| ultrawarm1.large + S3 | 110TiB | 6대 | $16,699 |

### 소량 보관의 고정 요금

원본이 1TiB여도 UltraWarm 노드는 최소 2대 필요합니다. medium 2대와 저장 요금은 월 $436입니다. 기존 hot 노드에 여유가 있어 gp3만 3.2TiB 늘릴 때는 $459로 차이가 거의 없습니다. 전용 마스터도 새로 추가해야 한다면 UltraWarm이 더 비쌉니다.

## 검색 지연이 커지는 조건

넓은 기간을 검색해 많은 샤드를 훑거나 캐시에 없는 데이터를 S3에서 읽으면 검색이 느려집니다.

| 검색 | 읽는 샤드(하루 28개 기준) | large 6대, vCPU 96개의 부담 |
|---|---|---|
| 하루 치 | 28개 | vCPU보다 샤드가 적음 |
| 7일 치 | 196개 | vCPU 하나가 샤드 2개 안팎 |
| 100일 치 | 2,800개 | vCPU 하나가 샤드 29개 안팎 |

`WarmCPUUtilization`이나 `WarmJVMMemoryPressure`가 높으면 저장 용량이 남아 있어도 노드를 늘립니다. 대시보드에서 넓은 기간을 매일 집계한다면 로그를 hot에 두거나 집계 결과를 따로 저장합니다.

큰 집계를 쓰는 대시보드가 있다면 집계 버킷 상한을 먼저 확인합니다. UltraWarm을 켠 도메인에서는 `search.max_buckets` 기본값이 65,536에서 10,000으로 낮아집니다.

## warm 전환 절차

warm 전환은 세그먼트를 하나로 합치는 작업부터 시작합니다. 이때 hot 노드의 CPU와 디스크를 쓰므로 적재가 적은 시간에 실행합니다. 이후 스냅샷을 만들고 샤드를 warm 노드로 옮깁니다.

- 한 번에 인덱스 하나씩 이동, 대기열 최대 200개
- 이동 중에도 검색 가능
- warm 인덱스는 읽기 전용, 수정은 hot으로 되돌린 뒤 진행
- hot으로 되돌리는 대기열은 최대 10개
- ISM 정책의 `warm_migration`으로 이동 자동화

## 일반 EC2+EBS가 유리한 조건

| 상황 | 이유 |
|---|---|
| 매일 여러 번 넓은 기간을 검색 | CPU와 S3 읽기가 병목이 됨 |
| 지난 인덱스를 자주 수정하거나 늦게 온 로그를 추가 | UltraWarm은 읽기 전용 |
| 보관량이 1~2TiB 정도 | 노드 2대와 전용 마스터의 고정 요금이 더 큼 |
| 예약 할인으로 비용을 고정하려 함 | UltraWarm에는 예약 인스턴스가 없음 |

OI2 warm은 쓰기와 예약 할인을 지원하지만 서울 리전에는 아직 제공되지 않습니다. 두 방식은 [hot·warm 인스턴스 선택]({{< relref "/observability/logs/opensearch/01-node-types/_index.md" >}})에서 비교할 수 있습니다.

{{% details title="근거와 계산 조건" closed="true" %}}

| 항목 | 내용 |
|---|---|
| 요금 | 2026-12-10 서울 온디맨드 × 730시간. gp3와 S3는 TiB당 1,024GB |
| hot 용량 | 원본 × 2 × 1.45. 디스크 사용률 90% |
| warm 용량 | 원본 × 1.1. 노드 용량 사용률 95% |
| 샤드 수 | 하루 프라이머리 1.1TiB, 샤드당 40GiB 안팎, 28개 |
| 캐시 동작 | AWS 발표문의 캐시·미리 읽기 설명. 캐시 크기와 적중률은 공개 문서에 없음 |
| 최소 노드 수 | UltraWarm 정식 출시 발표문의 2대 이상 조건 |
| 측정 | 검색 지연을 직접 측정한 값은 없음 |

{{% /details %}}

## 참고 자료

- [UltraWarm 스토리지](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/ultrawarm.html)
- [UltraWarm 노드별 최대 용량](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/limits.html)
- [UltraWarm의 구조와 비용 예시](https://aws.amazon.com/blogs/big-data/retain-more-for-less-with-ultrawarm-for-amazon-opensearch-service)
- [UltraWarm 정식 출시 발표](https://aws.amazon.com/blogs/aws/general-availability-of-ultrawarm-for-amazon-elasticsearch-service/)
- [스토리지 용량 계산](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-storage.html)
- [Amazon OpenSearch Service 요금](https://aws.amazon.com/opensearch-service/pricing/)
