---
title: "OLTP·OLAP — 주문 처리와 매출 분석으로 보는 저장소 선택"
linkTitle: "OLTP·OLAP"
description: "쇼핑몰 주문을 예로 OLTP·OLAP과 행 저장·컬럼 저장의 관계를 설명한다. 메트릭과 로그를 다룰 때 ClickHouse가 Prometheus나 OpenSearch를 대신할 수 있는 조건도 살펴본다."
date: 2027-01-01
lastmod: 2027-01-01
weight: 5
comments: false
url: "/database/oltp-olap/"
---

# OLTP·OLAP — 주문 처리와 매출 분석으로 보는 저장소 선택

> 2027-01-01에 확인한 각 제품의 공식 문서 기준입니다. 로그 수집 수치는 VictoriaMetrics가 2026년 10월에 공개한 벤치마크(ClickStack 2.39.1, OpenSearch 3.9.0)에서 인용했습니다. 직접 실험은 하지 않았습니다.

쇼핑몰에서 12345번 주문을 조회할 때와 지역별 월 매출을 계산할 때는 같은 주문 테이블을 쓸 수 있습니다. 주문 조회는 **OLTP(Online Transaction Processing)**, 매출 집계는 **OLAP(Online Analytical Processing)**에 속합니다.

OLTP와 OLAP은 데이터베이스에 맡기는 **일의 종류**를 가리킵니다. 행 저장과 컬럼 저장은 **데이터를 디스크에 배치하는 방식**입니다.

## 주문 한 건과 지역별 월 매출

OLTP는 서비스 요청이 들어올 때마다 몇 행씩 읽거나 씁니다. 주문 번호로 상세 내역을 찾거나 상품 번호로 재고를 한 개 줄이는 식입니다.

```sql
SELECT * FROM orders WHERE order_id = 12345;
UPDATE stock SET qty = qty - 1 WHERE product_id = 77 AND qty > 0;
```

쇼핑몰은 이런 요청에 빠르게 응답해야 합니다. 여러 고객이 동시에 주문해도 재고 수량은 맞아야 합니다. 위 `UPDATE`로 바뀐 행이 없으면 재고가 없다는 뜻이므로 주문을 확정하지 않습니다. 주문 등록과 재고 차감처럼 함께 처리할 작업을 한 단위로 묶는 트랜잭션이 중요한 이유입니다.

OLAP은 쌓인 데이터를 대량으로 읽고 집계합니다. 아래 쿼리는 2026년 1월 1일부터 들어온 주문을 지역과 월로 묶어 매출을 구합니다.

```sql
SELECT region, date_trunc('month', ordered_at), SUM(amount)
FROM orders
WHERE ordered_at >= '2026-01-01'
GROUP BY 1, 2;
```

주문이 수백만~수십억 행에 이르더라도 필요한 컬럼(열)은 지역(`region`), 주문 시각(`ordered_at`), 금액(`amount`)뿐입니다. OLAP에서는 이 많은 행을 얼마나 빠르게 읽고 집계하느냐가 중요합니다.

## 행 저장과 컬럼 저장의 차이

주문 번호, 지역, 금액을 주문 한 건씩 모아 두면 행 저장이고, 같은 항목끼리 모아 두면 컬럼 저장입니다.

```text
행 저장     [1, 서울, 3만] [2, 부산, 5만] [3, 서울, 2만]
컬럼 저장   [1, 2, 3] [서울, 부산, 서울] [3만, 5만, 2만]
```

행 저장에서는 인덱스로 주문 위치를 찾으면 그 자리에서 한 건의 값을 모두 읽을 수 있습니다. OLTP 데이터베이스가 주로 쓰는 방식입니다.

컬럼 저장에서는 매출 총액을 구할 때 금액만 읽으면 됩니다. 비슷한 값이 모여 있어 압축도 잘됩니다. 이런 이유로 OLAP 데이터베이스는 주로 컬럼 저장을 씁니다. 다만 행 전체를 읽거나 고치는 비용은 커집니다.

한 시스템에서 OLTP와 OLAP을 함께 처리하는 방식을 HTAP이라고 합니다. TiDB는 복제하도록 지정한 테이블을 행 저장소 TiKV에서 컬럼 저장소 TiFlash로도 복제해 두고 쿼리마다 읽을 곳을 고릅니다. SQL Server는 행 저장 테이블에 컬럼스토어 인덱스를 추가할 수 있습니다.

Cassandra와 HBase 같은 와이드 컬럼 저장소(wide-column store)는 키로 행을 찾아 읽고 씁니다. 이름에 컬럼이 들어가도 분석용 컬럼 저장소와는 용도가 다릅니다.

### 분석용 데이터베이스의 분리 시점

행 저장을 쓰는 PostgreSQL에서 월별 매출을 집계해도 그 작업은 OLAP입니다. 데이터가 적으면 쓰던 데이터베이스로도 충분합니다.

집계 쿼리가 주문 처리에 쓸 CPU와 디스크 입출력 자원을 차지해 서비스가 느려지면 먼저 집계를 읽기 복제본으로 옮깁니다. 운영 데이터베이스의 부하는 줄지만 복제본도 행 저장을 쓰므로 집계가 얼마나 빨라질지는 복제본의 사양과 부하에 달려 있습니다.

집계가 여전히 느리면 OLAP 데이터베이스를 따로 둡니다. 원본의 변경 내역을 수집해 보내거나(CDC) 일정한 주기로 데이터를 모아 보냅니다. 분석 결과에는 CDC의 처리 지연이나 배치 간격에 따른 시차가 생깁니다.

아래 그림에서 주문 내역, 이벤트, 메트릭이 각각 어느 저장소로 가는지 보겠습니다.

{{< flow src="_flow/1-저장소별-데이터-경로.json" />}}

## 인프라 메트릭과 요청별 지연 시간 분석

인프라 메트릭을 수집하고 알림을 보내는 용도라면 Prometheus나 VictoriaMetrics가 더 적합합니다. ClickHouse도 시간에 따라 기록한 값인 시계열을 저장하고 조회할 수 있지만, Prometheus의 규칙 파일을 그대로 실행하지는 못합니다.

### ClickHouse의 Prometheus 연동 범위

ClickHouse의 `TimeSeries` 테이블은 Prometheus가 `remote write`로 전송한 시계열을 받습니다. Prometheus의 쿼리 언어인 PromQL로 조회할 수 있어 Grafana에서 Prometheus 데이터 소스로 연결할 수도 있습니다.

다만 **TimeSeries 엔진은 아직 비공개 프리뷰**이고 이후 버전에서 호환성이 깨질 수 있습니다. ClickHouse Cloud에서는 프리뷰에 참여한 서비스만 PromQL을 쓸 수 있고, 직접 운영하는 서버에서는 관련 설정과 HTTP 핸들러를 구성해야 합니다. PromQL API도 일부만 제공합니다. Prometheus에서 쿼리 결과를 저장하던 기록 규칙은 규칙마다 뷰를 따로 만들어야 합니다.

Prometheus와 VictoriaMetrics의 차이는 [두 제품의 비교]({{< relref "/observability/metrics/prometheus-vs-victoriametrics/index.md" >}})에서 확인할 수 있습니다.

### 요청 한 건을 한 행으로 저장하는 방식

Prometheus는 라벨 값의 조합마다 시계열을 하나씩 만듭니다. `user_id`처럼 값의 종류가 많은 항목을 라벨로 쓰지 말라고 권하는 이유입니다.

ClickHouse에서는 요청 한 건을 이벤트 한 행으로 기록하고 `user_id`를 컬럼에 넣습니다. 나중에 사용자별 지연 시간을 여러 기준으로 집계하거나 주문 데이터와 조인해 분석하기에 적합합니다.

요청을 한 행씩 구분해도 일반 테이블에 쓸 때는 여러 행을 묶습니다. ClickHouse 문서는 동기 `INSERT`를 초당 한 번 정도로 유지하고 한 번에 최소 1,000행, 가능하면 1만~10만 행씩 넣기를 권합니다. 묶기 어려우면 비동기 `INSERT`를 씁니다.

## 로그의 단어 검색과 SQL 분석

여러 필드에서 단어를 찾아 관련도가 높은 순으로 로그를 보려면 OpenSearch가 적합합니다. 대량의 로그를 SQL로 집계하거나 다른 데이터와 조인하려면 ClickHouse가 좋습니다.

OpenSearch는 기본 설정에서 로그를 받을 때 텍스트를 단어로 나누고 각 단어가 어느 문서에 나오는지 기록합니다. 이 목록을 역색인이라고 합니다. 원본 JSON과 정렬·집계용 데이터인 `doc values`도 함께 저장합니다.

ClickHouse는 로그 필드를 컬럼별로 압축하고 기본 설정에서 최대 8,192행을 한 묶음으로 보고 묶음마다 기본 인덱스 항목을 하나씩 둡니다. 그래서 디스크를 대체로 OpenSearch보다 적게 씁니다. CPU 사용량은 ClickHouse 앞에서 로그를 행으로 바꾸는 수집기에 따라 달라집니다.

ClickHouse도 **26.2부터 역색인 방식의 텍스트 인덱스를 정식 지원**합니다. 켜면 단어 검색은 빨라지지만 인덱스를 만들고 저장하는 비용이 추가됩니다.

### 단일 노드의 로그 수집 자원 사용량

로그 저장소를 판매하는 VictoriaMetrics가 8 vCPU·32GB 단일 노드에 구조화 로그를 넣어 측정한 결과입니다. CPU와 메모리는 초당 1만 줄을 수집할 때의 값입니다. ClickStack은 ClickHouse에 수집기와 사용자 인터페이스를 묶은 제품입니다. OpenSearch의 압축, 정렬, 로그 템플릿은 조정하지 않았고 JVM 힙은 장비 메모리의 절반으로 지정했습니다.

| 측정 항목 | ClickStack | OpenSearch |
|---|---|---|
| CPU | 0.9코어 | 1.5코어 |
| 메모리 | 1.3GiB | 17.0GiB |
| 백만 줄당 디스크 | 82MiB | 561MiB |

이 시험에서 ClickStack이 쓴 디스크 공간은 OpenSearch의 약 7분의 1이었습니다. OpenSearch 메모리 사용량의 대부분은 이렇게 지정한 힙이므로 제품 자체의 효율 차이로 보기는 어렵습니다. 압축과 템플릿을 조정하면 차이가 줄어들 수 있습니다.

ClickHouse를 쓴다고 CPU 사용량이 늘 적지는 않습니다. 같은 시험에서 ClickHouse 기반의 SigNoz는 4.2코어를 썼고, 그중 2.7코어가 수집기에서 나왔습니다.

### SQL 분석이 필요 없는 로그 저장소

로그 조회와 집계만 필요하다면 로그 전용 저장소가 더 간단합니다. VictoriaLogs는 테이블을 미리 설계하지 않아도 로그를 받아 필드별로 컬럼에 저장합니다. Loki는 라벨만 인덱싱하고 로그 본문은 압축해 오브젝트 스토리지에 둡니다.

여섯 제품의 측정값은 [로그 수집 벤치마크]({{< relref "/observability/logs/11-log-ingestion-benchmark/index.md" >}})에, 제품별 선택 조건은 [로그 스택 비교]({{< relref "/observability/logs/10-log-stack-comparison/index.md" >}})에 있습니다.

## 작업별 저장소 선택 기준

| 하려는 일 | 먼저 검토할 저장소 |
|---|---|
| 주문·결제·회원 정보의 건별 조회와 수정 | PostgreSQL, MySQL, Aurora |
| 소규모 매출 집계 | 쓰던 데이터베이스, 서비스에 영향이 있으면 읽기 복제본 |
| 수억 행을 여러 기준으로 집계 | ClickHouse, BigQuery, Redshift, Snowflake |
| 인프라 메트릭 수집과 알림 | Prometheus + Alertmanager, VictoriaMetrics + vmalert + Alertmanager |
| 사용자·요청 단위 이벤트와 트레이스 분석 | ClickHouse |
| 로그 조회와 집계 위주의 간단한 운영 | VictoriaLogs, Loki |
| 대용량 로그의 SQL 분석 | ClickHouse |
| 여러 필드의 전문 검색과 관련도 정렬 | OpenSearch |

메트릭은 VictoriaMetrics에 두고 로그는 VictoriaLogs부터 검토하면 구성이 단순합니다. 로그를 SQL로 분석하거나 다른 데이터와 조인해야 할 때 ClickHouse를 추가합니다. 직접 관리할 항목은 [ClickHouse 운영]({{< relref "/data/clickhouse/_index.md" >}})에서 확인할 수 있습니다.

{{% details title="근거와 측정 조건" closed="true" %}}

| 항목 | 근거와 조건 |
|---|---|
| TimeSeries 엔진 | 공식 문서 표기는 private preview. 직접 운영하는 서버에서는 `enable_time_series_table = 1`로 활성화하고 HTTP 핸들러를 구성. ClickHouse Cloud에서는 프리뷰에 참여한 서비스만 사용 가능 |
| PromQL API | `/api/v1/query`, `/api/v1/query_range`와 라벨·메타데이터 조회 등 일부 엔드포인트만 구현 |
| ClickHouse 데이터 수정 | 경량 UPDATE는 테이블의 약 10%까지 작은 수정에 권장. 기존 mutation은 조건에 맞는 행이 들어 있는 파트를 다시 씀 |
| 로그 벤치마크 | OpenSearch 3.9.0, ClickStack 2.39.1. ClickStack 측정 범위에 수집기, ClickHouse, 보조 서비스 포함. 메모리는 페이지 캐시를 제외한 최고값. 제3자 재현은 확인하지 못함 |
| 수집 요청에 응답한 시점 | 벤치마크에서 OpenSearch는 디스크 동기화(`fsync`)를 마친 뒤 응답했고 ClickStack은 그보다 일찍 응답 |

{{% /details %}}

## 참고 자료

- ClickHouse — [OLAP 설명](https://clickhouse.com/resources/engineering/what-is-olap), [컬럼형 데이터베이스](https://clickhouse.com/docs/resources/support-center/knowledge-base/general-faqs/columnar-database), [기본 인덱스](https://clickhouse.com/docs/concepts/core-concepts/primary-indexes), [INSERT 방식](https://clickhouse.com/docs/concepts/best-practices/selecting-an-insert-strategy), [데이터 수정](https://clickhouse.com/docs/concepts/features/operations/update/overview), [TimeSeries 엔진](https://clickhouse.com/docs/reference/engines/table-engines/integrations/time-series), [Prometheus API](https://clickhouse.com/docs/concepts/features/connect-to-clickhouse/prometheus), [텍스트 인덱스](https://clickhouse.com/docs/reference/engines/table-engines/mergetree-family/textindexes)
- HTAP — [TiFlash](https://docs.pingcap.com/tidb/stable/tiflash-overview/), [SQL Server 컬럼스토어 인덱스](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/columnstore-indexes-overview)
- 메트릭 — [Prometheus 라벨 지침](https://prometheus.io/docs/practices/naming/), [VictoriaMetrics FAQ](https://docs.victoriametrics.com/victoriametrics/faq/)
- 로그 — [OpenSearch 역색인](https://docs.opensearch.org/latest/getting-started/intro/), [doc values](https://docs.opensearch.org/latest/mappings/mapping-parameters/doc-values/), [VictoriaLogs FAQ](https://docs.victoriametrics.com/victorialogs/faq/), [Loki 개요](https://grafana.com/docs/loki/latest/get-started/overview/), [구조화 로그 수집 벤치마크](https://victoriametrics.com/blog/structured-log-ingestion-benchmark/)
