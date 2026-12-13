---
title: "Amazon Data Firehose와 OpenSearch Ingestion의 로그 수집 경로와 보존 설계"
linkTitle: "수집 경로와 보존 설계"
description: "Firehose와 OpenSearch Ingestion의 기능·한도·과금을 비교하고 수집 경로를 고르는 조건을 살핀다. 보존·복제·이전 권고를 AWS 문서와 대조하고 서울 리전 단가로 가상 비용을 계산한다."
date: 2026-12-13
lastmod: 2026-12-13
weight: 2
url: "/logging/opensearch/02-ingestion-and-retention/"
---

# Amazon Data Firehose와 OpenSearch Ingestion의 로그 수집 경로와 보존 설계

로그를 Amazon OpenSearch Service에 넣을 때 고를 수 있는 관리형 경로는 Amazon Data Firehose와 Amazon OpenSearch Ingestion(이하 OSI)입니다. 두 경로의 기능과 비용을 비교하고, AWS 아키텍처 검토에서 자주 제시하는 보존·복제·이전 권고의 적용 조건을 살펴봅니다. 근거는 2026년 12월 13일에 확인한 AWS 문서와 서울 리전 가격표입니다. 성능을 직접 측정하지는 않았습니다.

## 두 수집 경로의 구조

Firehose는 레코드를 모아 지정한 목적지로 전달하는 전송 서비스입니다. 스트림마다 목적지를 하나 정하고 S3 백업을 설정합니다.

{{< flow src="_flow/1-1-firehose-경로.json" />}}

OSI는 AWS가 오픈소스 Data Prepper를 운영하는 서비스입니다. 소스·프로세서·싱크를 YAML로 정의하면 파이프라인이 파싱, 필터링, 조건별 라우팅을 처리합니다.

{{< flow src="_flow/1-2-osi-경로.json" />}}

## 기능과 한도 비교

| 항목 | Firehose | OSI |
|---|---|---|
| 소스 | Direct PUT, Kinesis Data Streams 등 | push는 HTTP·OTel, pull은 S3·Kinesis·Kafka·DynamoDB 등 |
| OpenSearch 목적지 | 스트림당 하나 | 파이프라인당 고유 도메인 하나. 같은 도메인의 여러 인덱스에 쓰기 가능 |
| S3 동시 적재 | 백업 설정에서 전체 문서 또는 실패 문서 선택 | S3 싱크를 별도로 추가. Parquet·Avro·JSON·NDJSON |
| 인덱스 이름 | 고정 이름에 시간·일·주·월 단위 접미사 | 이벤트 필드 값과 날짜 패턴을 조합 |
| 변환 | Lambda 호출. 요청·응답 각각 6MB, 실행 5분 한도 | 내장 프로세서(grok, date, drop events 등)와 Lambda |
| 버퍼 | 크기 1~100MB(기본 5MB), 간격 0~900초(기본 300초) | 기본은 메모리. push 소스는 영구 버퍼를 켜서 최대 72시간 보관 가능 |
| OpenSearch 장애 때 | 0~7,200초 재시도(기본 300초) 후 S3로 이동 | 재시도를 소진하면 S3 DLQ로 이동. 버퍼가 차면 HTTP 소스에 408 응답 |
| 중복 처리 | at-least-once. Firehose가 만든 문서 ID는 재시도에도 유지 | 이벤트 필드를 `document_id`로 지정. `create` 동작이면 같은 ID의 문서를 버림 |
| 확장 | 자동. 서울 Direct PUT 기본 한도는 초당 1MiB·1,000요청·10만 레코드, 상향 가능 | 최소·최대 OCU 사이에서 자동 확장. 상태 없는 파이프라인은 1~96 OCU, 영구 버퍼를 켜면 2~384 OCU |
| VPC 도메인 | 서브넷에 ENI를 만들어 전달. 시간당·GB당 추가 요금 | VPC 도메인에 쓰기 가능. 파이프라인 네트워크 설정은 생성 뒤 변경 불가 |
| 과금 | 수집 GB 기준. Direct PUT과 Kinesis 소스는 레코드마다 5KB 단위로 올려 과금 | 할당된 OCU 시간 기준. 로그가 없어도 최소 OCU만큼 과금, 중지하면 과금 없음 |

OCU 하나는 메모리 약 15GiB와 vCPU 2개로 구성됩니다. AWS가 제시한 단순 grok 하나를 쓰는 로그 파이프라인의 처리량은 OCU당 최대 초당 2MiB입니다. 프로세서가 늘면 처리량은 낮아집니다.

### Firehose 버퍼 간격과 색인 부하

Firehose 할당량 문서와 일부 자료는 버퍼 간격의 하한을 60초로 설명합니다. 이 글은 OpenSearch 목적지에 0초 설정을 허용하는 버퍼 설정 문서와 API 레퍼런스를 따릅니다. 0초로 설정하면 몇 초 안에 전달하지만, S3 백업에는 이 설정을 쓸 수 없습니다.

간격이 짧아지면 bulk 요청의 크기는 줄고 횟수는 늘어납니다. OR 계열 데이터 노드의 권장 bulk 크기는 10MB 안팎이고 refresh 간격은 최소 10초입니다. 버퍼를 0초로 낮춘 만큼 로그가 검색에 나타나는 시점도 빨라지지는 않습니다. 검색이 수십 초 늦어도 되는 로그라면 버퍼 크기를 10MB 이상으로 잡고 간격을 조절하는 편이 색인에 유리합니다.

### OSI 영구 버퍼와 중복 제거

OSI 영구 버퍼는 여러 가용 영역의 디스크에 로그를 보관해 유실을 줄입니다. 재전송된 로그가 같은 로그인지는 판별하지 않습니다. 영구 버퍼가 멱등성을 높인다는 설명은 로그 보관과 중복 제거를 혼동한 것입니다. 중복을 막으려면 수집기가 이벤트마다 고유한 필드를 넣고, OSI 싱크에서 그 필드를 `document_id`로 지정해야 합니다.

```yaml
sink:
  - opensearch:
      hosts: ["https://search-example.ap-northeast-2.es.amazonaws.com"]
      index: "app-logs-%{yyyy.MM.dd}"
      document_id: "${/event_id}"
      action: "create"
      aws:
        region: "ap-northeast-2"
```

문서 ID가 같아도 재시도 사이에 날짜가 바뀌거나 rollover가 일어나면 두 인덱스에 같은 로그가 들어갈 수 있습니다. ID는 인덱스 안에서만 유일하기 때문입니다. 위 예시는 싱크가 쓰는 시각으로 날짜를 정하므로 이 경우에 해당합니다.

Firehose에서 AWS가 로그용으로 권장하는 OpenSearch 생성 ID를 쓰면 도메인 CPU를 덜 씁니다. 다만 재시도한 로그가 새 ID로 다시 들어갈 수 있습니다. 로그 건수를 과금이나 감사에 쓴다면 중복 색인을 줄이는 기본값인 Firehose 생성 ID를 유지하는 편이 안전합니다.

## 수집 경로의 선택 조건

| 상황 | 선택 | 이유 |
|---|---|---|
| 가공이 거의 필요 없고 도메인 하나에 적재 | Firehose | 용량 하한이 없고 실패분의 S3 보관 설정이 단순 |
| 원본을 S3에 함께 보관 | Firehose | 백업 모드를 전체 문서로 설정하면 스트림 하나로 충분 |
| S3 사본을 Parquet로 적재 | OSI | Firehose의 형식 변환과 동적 파티셔닝은 S3 목적지 스트림에서만 동작 |
| 필드 값에 따라 인덱스를 나누거나 일부 로그를 버림 | OSI | 라우팅과 필터를 설정으로 처리 |
| 레코드가 1KB 안팎으로 작고 유입이 꾸준함 | OSI 비용을 먼저 계산 | Firehose는 레코드마다 5KB로 올려 과금 |
| 유입이 간헐적이거나 아주 적음 | Firehose | OSI는 유입이 없어도 최소 OCU만큼 과금 |
| OpenSearch가 몇 시간 멈춘 뒤에도 자동으로 적재 재개 | OSI 영구 버퍼 또는 앞단의 Kinesis·Kafka | Firehose 재시도는 기본 설정 범위에서 최대 2시간. 이후 S3로 간 문서는 직접 다시 적재해야 함 |

전처리나 여러 목적지가 필요하지 않으면 Firehose를 유지하라는 권고는 기능 면에서 타당합니다. 비용 차이도 작을지는 레코드 크기를 따져야 합니다. 뒤의 가상 계산에서는 유입량이 같아도 레코드가 1KB일 때와 5KB일 때 유리한 경로가 바뀝니다.

OSI에서 서로 다른 OpenSearch 도메인 두 곳에 쓰려면 파이프라인을 두 개 만들어야 합니다. 파이프라인당 고유 OpenSearch 싱크 할당량은 늘릴 수 없습니다.

## 보존과 클러스터 권고의 판단

| 권고 | 판단 | 확인할 조건 |
|---|---|---|
| OpenSearch와 S3에 동시 적재 | {{< badge "채택" good >}} | S3 사본의 형식과 파티션이 이후 조회 비용을 결정 |
| UltraWarm 축소 | {{< badge "채택" good >}} | 저장량과 함께 warm 검색의 동시성과 지연을 시험 |
| OpenSearch에서 S3 직접 쿼리 | {{< badge "조건부" warn >}} | OpenSearch 2.13 이상, Query Workbench로 만든 테이블 |
| OR2 데이터 노드 전환 | {{< badge "조건부" warn >}} | 전환 후 되돌릴 수 없음. 저장 시 암호화와 Graviton 전용 마스터 필요 |
| OR 계열에서 레플리카 0 | {{< badge "수정" bad >}} | 내구성은 유지되지만 노드 장애 중 가용성은 보장되지 않음 |
| 샤드 크기를 상한 근처로 통일 | {{< badge "수정" bad >}} | AWS 권장은 쓰기 위주 로그 30~50GiB, 검색 지연 우선 10~30GiB |
| VPC 도메인 신규 생성 후 이전 | {{< badge "채택" good >}} | 공개 엔드포인트와 VPC 사이 전환에는 새 도메인 필요 |
| 사용자 S3 스냅샷 리포지터리 | {{< badge "채택" good >}} | 자동 스냅샷은 14일 보관. 다른 도메인으로 복원할 수 없음 |

### OR 계열의 레플리카 수

OR1·OR2 같은 OpenSearch 최적화 인스턴스는 데이터를 S3에 동기 복사하며, AWS는 이 구조의 내구성을 11 9s로 설명합니다. 인스턴스별 저장 구조와 스펙은 [hot·warm 인스턴스 선택]({{< relref "/observability/logs/opensearch/01-node-types/index.md" >}})에서 다룹니다.

노드를 잃으면 S3 사본으로 데이터를 복구할 수 있습니다. 그러나 레플리카가 없는 샤드는 복구가 끝날 때까지 검색과 색인을 받지 못하고, 인덱스는 red가 됩니다. 문서는 복구 시간이 데이터양에 따라 달라진다고 설명합니다. AWS 모범 사례에서는 인덱스마다 레플리카를 하나 이상 권장하며, Multi-AZ with Standby 구성에는 둘 이상이 필요합니다.

색인 중인 인덱스와 장애 때 즉시 조회할 최근 로그에는 레플리카를 하나 이상 유지하고, 잠시 조회가 끊겨도 되는 오래된 인덱스에만 0을 검토하는 편이 안전합니다. UltraWarm은 S3가 원본이므로 warm 저장량을 계산할 때 프라이머리만 포함하면 됩니다.

### UltraWarm 축소와 S3 직접 쿼리

UltraWarm은 노드 시간과 실제 저장량을 따로 과금합니다. 주소 지정 용량이 남는 노드를 줄이면 노드 시간 요금을 절감할 수 있지만, 저장 요금은 실제 쓴 양으로 계산하므로 줄지 않습니다. `ultrawarm1.medium`은 노드당 1.5TiB, `ultrawarm1.large`는 20TiB까지 다룹니다. 노드를 줄이면 검색용 CPU와 캐시도 함께 줄어듭니다. 넓은 시간 범위를 검색해 본 뒤 축소 여부를 결정해야 합니다.

OpenSearch Dashboards에서 S3를 직접 조회하는 방식은 가끔 찾아보는 보관 로그에 맞습니다. 쿼리를 실행하면 세션이 최소 3분 동안 유지되고 OCU 시간으로 과금합니다. Glue에서 만든 기존 테이블은 그대로 쓸 수 없어 Query Workbench에서 다시 만들어야 합니다. 짧은 주기로 갱신하는 대시보드에는 hot이나 warm 인덱스가 낫습니다.

### 샤드 크기와 인덱스 분할 기준

인덱스별 프라이머리 샤드 수는 다음 식으로 계산합니다. AWS 문서의 식을 로그 인덱스에 맞춰 옮겼습니다.

```text
프라이머리 샤드 수 ≈ 인덱스 하나의 원본 크기 × 1.1 ÷ 목표 샤드 크기
```

인덱스 하나에 100GiB를 담는 가상 조건에서 목표 샤드 크기를 30GiB로 잡으면 계산값은 약 3.7입니다. 이 경우 프라이머리 샤드 네 개로 시작합니다. OR 계열에는 활성 프라이머리 샤드 수를 데이터 노드 수에 맞추라는 별도 권장이 있습니다. 작은 인덱스까지 노드 수만큼 나누면 샤드가 지나치게 작아집니다. 이 권장은 유입이 큰 인덱스에만 적용하고, 나머지는 크기 기준을 따릅니다.

### VPC 도메인 이전과 스냅샷

| 방법 | 장점 | 주의할 점 |
|---|---|---|
| 동시 적재 후 전환 | 수집을 멈추지 않고 새 도메인을 검증 | 보존 기간만큼 두 도메인의 비용이 겹침. 과거 로그는 새 도메인에 없음 |
| 수동 스냅샷 복원 | 과거 인덱스를 그대로 옮김 | 스냅샷 이후 로그는 별도 적재 필요. 같은 이름의 인덱스가 있으면 복원 실패 |

두 방법을 함께 쓰면 보존 기간이 끝날 때까지 기다릴 필요가 없습니다. 새 로그를 두 도메인에 적재하면서, 쓰기가 끝난 과거 인덱스만 스냅샷으로 복원합니다. 새 로그는 수집기나 앞단의 Kinesis·Kafka에서 두 경로로 나눠 보내야 합니다.

Firehose의 OpenSearch 목적지 업데이트 API에는 VPC 설정 항목이 없으므로, VPC 도메인용 스트림을 새로 만드는 방향으로 계획하는 편이 안전합니다. OSI 싱크는 도메인의 표준 엔드포인트를 요구하고 사용자 지정 엔드포인트를 받지 않습니다. 이 때문에 수집 경로를 DNS 이름만 바꿔 전환하기도 어렵습니다.

자동 스냅샷은 시간마다 생성됩니다. 이전이나 장기 보관용 스냅샷은 자신의 S3 버킷을 수동 스냅샷 리포지터리로 등록해 관리합니다. 리포지터리 하나에 쓰기 권한을 가진 도메인은 하나여야 하며, 버킷에 Glacier 수명 주기 규칙을 설정하면 안 됩니다. 스냅샷 실행은 ISM이나 Snapshot Management로 자동화합니다.

## 서울 리전 제공 여부와 단가

| 기능 | 서울 리전(2026-12-13 확인) | 온디맨드 단가 |
|---|---|---|
| Firehose, Direct PUT·Kinesis 소스 | 제공 | 첫 500TB $0.036/GB |
| Firehose VPC 전달 | 제공 | $0.01/GB, AZ마다 $0.013/시간 |
| Firehose Parquet·ORC 변환 | 제공 | $0.022/GB |
| OpenSearch Ingestion | 제공 | $0.266/OCU-시간 |
| S3 직접 쿼리 | 제공 | $0.293/OCU-시간 |
| UltraWarm | 제공 | medium $0.279/시간, large $3.144/시간, 저장 $0.026/GB-월 |
| OR1·OR2·OM2 데이터 노드 | 제공 | [hot·warm 인스턴스 선택]({{< relref "/observability/logs/opensearch/01-node-types/index.md" >}}) 참고 |
| OI2 데이터 노드 | 서울 리전 없음(가격표에 항목 없음) | — |
| OpenSearch 3.3 이상의 쓰기 가능한 warm 계층 | 서울 리전 없음(warm 노드가 OI2 전용) | — |
| S3에서 도메인으로 넣는 intelligent ingestion | 서울 리전 없음(지원 목록에 없음) | — |

### 수집 비용의 가상 계산

아래 값은 실제 사용량과 무관한 가상 계산입니다. 하루 100GB, 한 달 30일(720시간), 변환 없음, VPC 도메인 전달, AZ 세 곳을 가정했습니다.

| 구성 | 계산 | 월 비용 |
|---|---|---|
| Firehose, 레코드 5KB | 3,000GB × $0.036 + VPC $58.08 | $166.08 |
| Firehose, 레코드 1KB | 15,000GB × $0.036 + VPC $58.08 | $598.08 |
| OSI 2 OCU | 2 × 720시간 × $0.266 | $383.04 |
| OSI 4 OCU, 영구 버퍼 사용 | 4 × 720시간 × $0.266 | $766.08 |

하루 100GB는 평균 초당 1.1MiB에 해당하므로, 간단한 파이프라인이라면 2 OCU의 처리 범위 안입니다. 영구 버퍼를 쓰면 OCU를 연산과 버퍼에 1:1로 나눠 쓰므로 같은 연산 용량을 확보하는 데 두 배를 잡았습니다. 유입이 몰릴 때의 최대치와 프로세서 부하에 따라 필요한 OCU는 더 늘어납니다.

Firehose는 OpenSearch로 보낼 레코드가 한 줄짜리 JSON 객체여야 합니다. 여러 로그를 한 레코드로 묶어 5KB 올림 과금을 피하기도 어렵습니다.

UltraWarm 노드 수와 월 요금 계산은 [warm 110TiB 가정의 hot·warm 기간 설계]({{< relref "/observability/logs/opensearch/01-node-types/index.md#warm-110tib" >}})에 있습니다.

{{< details title="근거와 확인 조건" closed="true" >}}

| 항목 | 확인한 내용 |
|---|---|
| 확인 시점 | 2026-12-13. 가격표 게시 시각은 OpenSearch Service·Firehose 2026-12-10 |
| 가격 | 서울(ap-northeast-2) 온디맨드. 세금, 데이터 전송, S3 요청, Lambda, OpenSearch 데이터 노드 비용은 계산에서 제외. 1TB는 1,000GB로 계산 |
| Firehose 버퍼 | 버퍼 설정 문서와 API 레퍼런스는 0~900초, 할당량 문서는 60~900초. 앞의 두 문서를 기준으로 사용 |
| Firehose VPC 비용 | 3,000GB × $0.01 + AZ 3곳 × 720시간 × $0.013 = $58.08 |
| Firehose 재시도 | 설정 범위는 0~7,200초. AWS Support에 요청하면 더 늘릴 수 있다는 안내가 있음. Direct PUT 데이터는 최대 24시간 보관 |
| Firehose VPC 변경 | `AmazonopensearchserviceDestinationUpdate`에 `VpcConfiguration`이 없다는 점을 근거로 판단. 실제 변경은 시험하지 않음 |
| OSI 종단 간 확인 응답 | 기능 개요에는 S3 소스만 지원한다고 기재. Kinesis와 MSK 연동 문서에도 같은 설정의 예시가 있으므로 사용할 소스의 문서와 실제 동작을 함께 확인할 것 |
| OSI 처리량 | OCU당 최대 초당 2MiB는 단일 소스, 단순 grok, 싱크 하나를 둔 조건에서 AWS가 제시한 수치 |
| 날짜 경계의 중복 | 문서 ID가 인덱스 안에서만 유일하다는 동작에 근거한 추론. 별도 재현 시험은 하지 않음 |
| 레플리카 0의 영향 | OR 문서의 red 인덱스 자동 복구 설명과 OpenSearch Service 모범 사례를 종합. 복구 시간은 측정하지 않음 |
| OR2 전환 | 기존 도메인은 OpenSearch 2.15 이상, 새 도메인은 2.11 이상. 전환 뒤 일반 인스턴스로 되돌릴 수 없다고 문서에 명시 |
| OI2 | 서울 가격표에 OI2 인스턴스 항목이 없는 것을 근거로 판단 |

{{< /details >}}

## 참고 자료

- [Firehose 버퍼와 S3 백업 설정](https://docs.aws.amazon.com/firehose/latest/dev/create-configure-backup.html)
- [Firehose 전달 실패 처리](https://docs.aws.amazon.com/firehose/latest/dev/retry.html)
- [Firehose 문서 ID 옵션 API](https://docs.aws.amazon.com/firehose/latest/APIReference/API_DocumentIdOptions.html)
- [Firehose 요금](https://aws.amazon.com/firehose/pricing/)
- [OpenSearch Ingestion 파이프라인 기능](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/osis-features-overview.html)
- [OpenSearch Ingestion 확장과 OCU](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/ingestion-scaling.html)
- [OpenSearch Service 엔드포인트와 할당량](https://docs.aws.amazon.com/general/latest/gr/opensearch-service.html)
- [OpenSearch 최적화 인스턴스](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/or1.html)
- [OpenSearch Service 모범 사례](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp.html)
- [샤드 수 선택](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-sharding.html)
- [S3 직접 쿼리](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/direct-query-s3-overview.html)
- [VPC 도메인](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/vpc.html)
- [인덱스 스냅샷](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/managedomains-snapshots.html)