---
title: "MQ·Kafka·Pulsar — 작업 큐와 이벤트 로그를 고르는 기준"
linkTitle: "MQ·Kafka·Pulsar"
description: "작업 분배와 이벤트 재처리에 맞춰 SQS, RabbitMQ, Kafka, Pulsar를 비교한다. 클라우드에서 Pulsar가 브로커 확장에 유리한 이유와 가용 영역 간 복제 비용이 남는 이유를 살펴본다."
date: 2026-12-30
lastmod: 2026-12-30
weight: 40
comments: false
url: "/messaging/mq-kafka-pulsar/"
---

# MQ·Kafka·Pulsar — 작업 큐와 이벤트 로그를 고르는 기준

> 2026-12-30에 확인한 RabbitMQ 4.4.2, Kafka 4.4.0, Pulsar 5.0.2 문서와 AWS 문서 기준입니다. 직접 실험은 하지 않았습니다. 성능 수치는 공개 벤치마크에서 인용했고 가용 영역(AZ) 간 전송비는 AWS 공식 단가로 계산했습니다.

주문 통계를 내는 로직을 고치면 지난달 주문부터 다시 읽어야 할 수 있습니다. 그때 주문 확인 메일까지 다시 보내면 곤란합니다.

아래 그림에서 메일 발송과 통계 집계가 끝난 뒤 어느 쪽에 메시지가 남는지 보겠습니다.

{{< flow src="_flow/1-큐와-로그의-소비.json" />}}

메일 발송 프로그램(워커)이 처리 완료 신호(ack)를 보내면 작업 큐는 해당 메시지를 지웁니다. 이벤트 로그에는 통계 서비스가 이미 읽은 주문도 보존 기간 동안 남습니다.

큐와 로그는 메시지를 소비하는 방식에 따른 구분입니다. 한 제품에서도 두 방식을 함께 쓸 수 있습니다.

클라우드에는 Kafka보다 Pulsar가 맞다는 말도 나눠서 봐야 합니다. 브로커를 자주 늘리고 줄인다면 Pulsar가 유리합니다. 하지만 가용 영역 사이의 복제 비용은 Pulsar에도 남고, 직접 운영할 구성 요소는 더 많습니다.

## MQ의 작업 분배와 재전달

메시지 큐(MQ)는 주문이 몰릴 때 메일 발송 요청을 쌓아 둡니다. 워커는 각자 처리할 수 있는 속도로 요청을 가져갑니다. 같은 큐에 워커를 더 연결하면 작업이 나뉩니다.

메일을 보낸 워커가 ack 직전에 멈추면 아래와 같이 같은 작업이 다른 워커에게 넘어갈 수 있습니다.

{{< seq src="_seq/2-ack와-재전달.json" />}}

최소 한 번 전달(at-least-once) 방식에서는 메시지 유실을 막는 대신 중복을 허용합니다. 워커는 같은 작업을 여러 번 받아도 결과가 같도록 만들어야 합니다. 계속 실패하는 메시지는 재전달 한도를 정해 별도 큐(Dead Letter Queue, DLQ)로 보내도록 설정합니다.

### Amazon SQS

AWS에서 작업만 나눠 처리한다면 SQS가 가장 간단합니다. 메시지를 중계하는 서버(브로커)를 AWS가 운영합니다.

워커가 메시지를 받으면 SQS는 다른 워커에게 그 메시지를 잠시 숨깁니다. 기본 30초, 최대 12시간인 이 기간 안에 워커가 메시지를 삭제하지 않으면 다시 전달될 수 있습니다. 선입선출(FIFO) 큐도 순서는 같은 메시지 그룹 안에서만 보장합니다.

### RabbitMQ

같은 주문을 여러 서비스에 한 부씩 보내려면 서비스마다 큐를 둡니다. RabbitMQ에서는 교환기(exchange)가 발행자로부터 메시지를 받아 미리 정한 규칙에 따라 각 큐로 보냅니다.

메시지를 여러 노드에 복제하려면 [Raft]({{< relref "/study/consensus/01-raft/index.md" >}}) 기반의 쿼럼 큐(quorum queue)를 씁니다. 4.3부터 32단계 우선순위를, 4.4부터 지연 전달을 지원합니다. 재전달 한도로 실패 메시지를 걸러 낸다면 `basic.nack` 대신 `basic.reject`로 되돌려야 합니다. 4.3부터 `basic.nack`으로 되돌린 메시지는 한도에 세지 않습니다.

처리한 주문을 다시 읽어야 한다면 RabbitMQ 안에서도 로그 방식인 Streams를 쓸 수 있습니다. 공식 문서는 쿼럼 큐에 메시지가 500만 건 이상 쌓이는 용도에도 Streams를 권합니다.

## Kafka의 이벤트 로그와 브로커 증설

여러 서비스가 같은 주문을 각자 읽고 필요할 때 과거 주문부터 다시 처리한다면 Kafka가 적합합니다. 데이터베이스 변경 내역 수집(CDC)이나 로그 파이프라인에도 쓰입니다.

Kafka는 메시지를 주제별로 모은 토픽을 파티션으로 나눕니다. 새 메시지는 각 파티션 끝에 순서대로 붙습니다. 일을 나눠 맡는 소비자 그룹 안에서는 한 번에 한 소비자만 각 파티션을 읽습니다. 어디까지 읽었는지 나타내는 오프셋은 그룹마다 따로 관리합니다.

### 기존 파티션의 재배치

파티션마다 리더 브로커가 쓰기를 받고 다른 브로커가 사본을 보관합니다. 오픈소스 Kafka에서 새 브로커가 기존 파티션을 맡기까지 어떤 데이터가 이동하는지 보겠습니다.

{{< flow src="_flow/3-kafka-브로커-추가.json" />}}

브로커를 추가해도 기존 파티션은 자동으로 옮겨 가지 않습니다. 운영자가 파티션을 재배치하면 새 브로커로 데이터를 복사해야 합니다.

계층형 저장소(Tiered Storage)를 쓰면 기록이 끝난 로그 구간(세그먼트)을 S3 같은 원격 저장소로 옮겨 복사량을 줄일 수 있습니다. Apache Kafka에는 S3 연동 구현이 들어 있지 않아 플러그인을 따로 골라야 합니다. 쓰는 중인 세그먼트는 여전히 브로커끼리 복제합니다. 4.4에서도 로그 컴팩션을 쓰는 토픽에는 계층형 저장소를 적용할 수 없습니다.

Amazon MSK Express는 AWS가 저장소를 관리합니다. 새 Express 클러스터에서는 증설 뒤 파티션 자동 재분배도 기본으로 켜져 있습니다.

### Kafka에서의 작업 분배

메일 발송처럼 독립적인 작업을 나눌 때는 4.2부터 운영 환경용으로 지원하는 Share Groups를 쓸 수 있습니다. 파티션 수보다 많은 소비자가 메시지별로 ack를 보낼 수 있는 대신, 서로 다른 배치 사이에서는 순서를 보장하지 않습니다.

DLQ는 4.4에서 추가됐습니다. `share.version`을 2로 올리고 DLQ 토픽을 지정해야 동작하며, 기본 설정에서는 원본 메시지의 메타데이터만 남습니다. MSK Express는 Kafka 4.2를 쓰더라도 Share Groups를 아직 지원하지 않습니다.

## Pulsar의 구독 방식과 저장소 분리

Pulsar에서는 주문 토픽 하나를 작업 큐와 이벤트 로그로 함께 쓸 수 있습니다. 메일 워커들은 Shared 구독으로 작업을 나눠 맡고, 통계 서비스는 Exclusive 구독으로 혼자 읽습니다. 같은 주문의 이벤트를 순서대로 읽으려면 주문 번호를 메시지 키로 지정해 한 파티션에 모아야 합니다. 처리한 주문을 다시 읽으려면 보존 설정이 필요합니다.

클라우드에서 오픈소스 Kafka보다 Pulsar가 유리한 점은 저장소와 별개로 브로커를 늘릴 수 있다는 데 있습니다. 메시지는 BookKeeper라는 저장 시스템의 노드(bookie)에 보관합니다.

그림에서 토픽을 넘겨받은 새 브로커가 기존 메시지를 어디서 읽는지 살펴보겠습니다.

{{< flow src="_flow/4-pulsar-브로커-추가.json" />}}

토픽을 담당하는 브로커가 바뀌어도 기존 사본은 같은 bookie에 남습니다. 실제 담당은 여러 토픽을 묶은 번들(bundle) 단위로 바뀝니다. 그림은 토픽마다 번들이 다른 경우입니다. 데이터를 복사할 필요는 없지만 클라이언트가 다시 연결하는 동안 잠깐 지연이 생깁니다.

저장 공간이 부족하면 bookie를 추가해 새 데이터부터 맡길 수 있습니다. bookie를 빼거나 장애가 나면 기존 데이터의 사본을 다른 bookie에 다시 만들어야 합니다.

### 직접 운영할 때의 부담

브로커, BookKeeper, 메타데이터 저장소를 모두 관리해야 합니다. 공식 문서의 최소 배포 예시는 메타데이터용 서버 3대와 브로커·bookie 겸용 서버 3대입니다. bookie에는 저널과 데이터 전용 디스크를 따로 두도록 권합니다.

Kubernetes용 Helm 차트의 기본 분산 단위는 노드입니다. AZ 분산과 운영에 필요한 보안은 직접 설정해야 합니다.

여러 팀이 쓰는 클러스터에서는 테넌트와 네임스페이스 단위로 권한과 정책을 나눌 수 있습니다. 지역 간 복제도 내장돼 있습니다. 다만 부하에 따라 토픽 내부 구간을 나누고 합치는 5.0의 Scalable Topics는 Java v5 클라이언트에서만 쓸 수 있고 지역 간 복제를 지원하지 않습니다.

AWS가 직접 운영하는 관리형 Pulsar는 찾지 못했습니다. 관리형 서비스로는 StreamNative Cloud와 Tencent Cloud의 TDMQ for Pulsar가 있습니다.

## AZ 간 복제와 전송비

Pulsar도 브로커를 늘릴 때와 달리 새 주문이 들어올 때마다 메시지를 복제합니다. 서울 리전 EC2에서 직접 운영하면 AZ를 넘는 데이터에 송신과 수신 각각 GB당 0.01달러, 합계 0.02달러가 듭니다.

AZ 세 곳에 사본을 하나씩 둔 그림에서 다른 AZ로 보내는 사본이 몇 벌인지 세어 보겠습니다.

{{< flow src="_flow/5-디스크-복제의-az-전송.json" />}}

Kafka 리더는 다른 AZ의 브로커에 사본 두 벌을 보냅니다. Pulsar 브로커도 bookie 세 대에 쓰면 그중 두 벌이 AZ를 넘습니다.

발행과 소비까지 포함하면 아래 그림에서 소비자 그룹을 늘릴 때마다 전송량이 늘어나는 구간을 볼 수 있습니다.

{{< lane src="_lane/7-쓰기-1gb당-az-전송량.json" />}}

클라이언트가 AZ를 가리지 않고 접속하고 소비자 그룹이 하나라면, 두 제품 모두 쓰기 1GB당 평균 약 3.33GB가 AZ를 넘습니다. Kafka는 리더에서, Pulsar는 브로커 캐시에서 읽는 조건입니다. 압축 후 초당 100MiB가 들어오면 30일간 전송비만 약 1만 6,900달러입니다.

Kafka의 일반 소비자 그룹은 같은 AZ의 사본에서 읽도록 설정해 소비 구간의 전송비를 줄일 수 있습니다. Grab은 이 설정으로 AZ 간 트래픽이 25% 줄고 발행부터 소비까지 걸리는 시간은 최대 500ms 늘었다고 밝혔습니다.

Amazon MSK는 브로커 간 복제 전송료를 받지 않습니다. 대신 브로커와 저장소 요금을 내고, Express는 유입 데이터에도 요금이 붙습니다. 직접 운영하는 비용과는 이 항목까지 합쳐 비교해야 합니다.

### S3에 직접 쓰는 방식

WarpStream, AutoMQ, Confluent Freight는 메시지를 모아 S3 같은 오브젝트 스토리지에 바로 쓰는 Kafka 호환 제품입니다.

앞의 디스크 복제 그림과 비교해 새 메시지가 처음 저장되는 곳을 보겠습니다.

{{< flow src="_flow/6-s3-직접-쓰기의-az-전송.json" />}}

클라이언트까지 같은 AZ의 브로커에 붙이려면 제품에 따라 AZ를 따로 지정해야 합니다. 브로커 간 복제 전송비는 빠지지만 S3 요청 요금이 들고 지연이 길어집니다. WarpStream이 S3 Standard에서 자체 측정한 발행부터 소비까지의 지연은 99백분위수(p99)가 2초 미만이었습니다. 수십 ms 안에 응답해야 하는 서비스에는 맞지 않습니다.

Apache Kafka에서 이 방식을 도입할 필요성에 합의한 제안인 KIP-1150은 승인됐습니다. 세부 설계인 KIP-1163과 KIP-1164는 논의 중이며 Diskless Topics는 4.4까지 출시되지 않았습니다. Pulsar 쪽에서는 StreamNative의 상용 엔진 Ursa가 저비용 모드에서 오브젝트 스토리지에 직접 씁니다.

## 메시지 처리 기능과 운영 범위 비교

| 항목 | SQS | RabbitMQ | Kafka | Pulsar |
|---|---|---|---|---|
| 처리한 메시지 다시 읽기 | 불가 | Streams 사용 시 | 보존 기간·용량 안에서 가능. 컴팩션 토픽은 과거 값이 지워질 수 있음 | 보존 설정 시 |
| 메시지별 처리 완료 | 삭제 요청 | ack | Share Groups | 모든 구독 유형 |
| 지연 전달 | 최대 15분 | 4.4 쿼럼 큐 | 4.4 Share Groups 문서에서 찾지 못함 | Shared·Key_Shared |
| 팀별 권한과 자원 관리 | 큐별 IAM 권한 | 가상 호스트 | 토픽 이름 규칙, 접근 제어 목록, 할당량 | 테넌트, 네임스페이스 |
| 직접 운영할 구성 요소 | 없음 | 브로커 | 브로커, 메타데이터 컨트롤러 | 브로커, bookie, 메타데이터 저장소 |
| AWS 자사 관리형 서비스 | SQS | Amazon MQ | MSK | 찾지 못함 |

## 공개 벤치마크와 디스크 기록 조건

Kafka 4.x와 Pulsar 5.x를 같은 조건에서 비교한 신뢰할 만한 공개 측정은 찾지 못했습니다. 아래 결과는 Kafka 판매사 Confluent와 Pulsar 판매사 StreamNative가 각각 구버전으로 측정한 값입니다.

두 시험 모두 서버 3대에 파티션 100개를 두고 1KB 메시지를 보냈습니다. 버전과 측정값은 Kafka, Pulsar 순입니다. 두 회사가 지연을 잰 구간이 달라 지연 수치는 같은 회사의 시험 안에서만 비교해야 합니다.

| 판매사·측정 시점 | 버전 | Pulsar 저널 | 최대 처리량 | 지연 측정 구간 | p99 지연 |
|---|---|---|---|---|---|
| Confluent 2020년 8월 | 2.6 / 2.6 | 켬 | 605 / 305MB/s | 발행부터 소비까지, 200MB/s | 5 / 25ms |
| StreamNative 2022년 4월 | 3.0.0 / 2.9.1 | 켬 | 1,087 / 800MB/s | 발행 응답까지, 500MB/s | 3.46 / 7.89ms |
| StreamNative 2022년 4월 | 3.0.0 / 2.9.1 | 끔 | 1,087 / 1,600MB/s | 발행 응답까지, 500MB/s | 3.46 / 1.58ms |

Pulsar는 기본 설정에서 쓰기 기록인 저널을 디스크에 강제로 반영한 뒤 응답합니다. 이 작업을 `fsync`라고 합니다. 두 시험에서 Kafka는 메시지마다 `fsync`를 기다리지 않고 다른 브로커의 사본으로 데이터를 보호했습니다.

StreamNative의 시험에서도 Pulsar 저널을 켜면 Kafka가, 끄면 Pulsar가 앞섰습니다. 같은 보고서에서 Pulsar의 처리량이 Kafka의 2.5배였던 조건은 파티션 한 개였습니다.

도입 전에는 디스크 기록 조건과 파티션 수를 맞추고 장애 뒤 적체를 해소하는 시간도 재야 합니다. 유입량이 일정한 상태에서 소비가 한 시간 멈추면 복구 뒤 유입량의 1.2배로 처리해도 밀린 작업을 비우는 데 다섯 시간이 걸립니다.

## 용도와 운영 여건에 따른 선택 기준

| 필요한 일 | 먼저 검토할 제품·기능 | 도입 전에 확인할 조건 |
|---|---|---|
| AWS에서 독립적인 작업 분배 | SQS | 메시지당 최대 1MiB, 최장 14일 보존 |
| 메시징 프로토콜 AMQP 연동이나 복잡한 라우팅 | RabbitMQ | 예상 적체량과 브로커 운영 주체 |
| 여러 서비스가 같은 이벤트를 읽고 재처리 | 관리형 Kafka | 필요한 기능을 지원하는 서비스와 버전 |
| 기존 Kafka에서 작업 분배까지 처리 | Share Groups | 배치 간 순서가 바뀌어도 되는지, 관리형 서비스가 지원하는지 |
| 1~2초 지연을 허용하는 대량 로그 수집·분석 | S3에 직접 쓰는 Kafka 호환 제품 | S3 요청 요금과 판매사 의존도 |
| 여러 팀과 지역이 큐와 로그를 함께 쓰는 플랫폼 구축 | Pulsar | BookKeeper까지 운영할 인력이나 이용 가능한 관리형 서비스 |

이미 Kafka를 쓰고 있다면 파티션 재배치에 실제로 드는 수고와 BookKeeper를 상시 운영하는 부담을 견줘야 합니다. 특히 MSK Express에서는 자동 재분배가 어디까지 해결해 주는지부터 확인하는 편이 좋습니다. 같은 조건으로 디스크에 사본을 세 벌씩 두면 Pulsar로 옮겨도 AZ 간 복제 비용은 줄지 않습니다.

일본 LY Corporation은 LINE과 Yahoo Japan의 합병 뒤 메시징 시스템을 하나로 합치는 방안을 검토했습니다. 두 제품을 모두 유지하고 팀이 용도에 따라 고르는 쪽을 택했습니다.

{{% details title="근거와 계산 조건" closed="true" %}}

| 항목 | 근거와 조건 |
|---|---|
| Pulsar 사본 수 | 5.0.2의 기본값은 저장 노드 집합 크기·쓰기 사본 수·응답을 기다릴 사본 수가 모두 2. 비용 계산은 각각 3·3·2로 설정한 경우 |
| AZ 간 전송량 | AZ 세 곳에 고르게 배치하고 클라이언트가 AZ를 가리지 않고 접속할 때 쓰기 1GB당 발행 2/3GB + 복제 2GB + 소비 그룹마다 2/3GB. 응답을 기다릴 사본 수를 줄여도 전송량은 동일 |
| Pulsar 캐시 미스 | 브로커 캐시에 없는 데이터를 읽으면 bookie에서 브로커로 보내는 전송량이 추가될 수 있음 |
| 월 전송비 | 압축 후 100MiB/s로 30일간 253,125GiB 유입. 1GB와 1GiB를 같게 보고 253,125 × (2/3 + 2 + 2/3) × 0.02달러 = 16,875달러. 서버·디스크 요금 제외 |
| AZ 전송 단가 | 서울 리전 2026년 12월 가격표 |
| MSK 전송 | 브로커 간 복제 무료. 클라이언트 전송은 일반 요금이며 일부 인스턴스 유형은 단가가 다름 |
| Confluent 벤치마크 | i3en.2xlarge 3대, 사본 3개. Kafka는 기본 `fsync` 설정, Pulsar는 저널 `fsync` 사용 |
| StreamNative 벤치마크 | i3en.6xlarge 3대, 사본 3개. 파티션 한 개에서 Pulsar 700MB/s와 580MB/s, Kafka 280MB/s |
| WarpStream 지연 | 2024년 자체 측정, 유입량 1GiB/s |
| Pulsar DLQ | `negativeAcknowledge`의 재전달 횟수는 메모리에만 남아 브로커 재시작이나 토픽 담당 변경 때 초기화될 수 있음. Shared 구독에서 횟수 상한을 확실히 지키려면 `reconsumeLater`와 `enableRetry(true)` 사용 |
| SQS FIFO 처리량 | 서울 리전 고처리량 모드의 기본 한도는 API별 초당 2,400건 |
| 관리형 Pulsar | DataStax의 Astra Streaming은 2026년 10월 9일 구독 판매 중단, 2028년 1월 31일 서비스 종료 예정 |

{{% /details %}}

## 참고 자료

- Kafka — [4.4.0 발표](https://kafka.apache.org/blog/2026/10/22/apache-kafka-4.4.0-release-announcement/), [4.2.0 발표](https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/), [3.9.0 발표](https://kafka.apache.org/blog/2024/11/06/apache-kafka-3.9.0-release-announcement/), [Tiered Storage](https://kafka.apache.org/44/operations/tiered-storage/), [KIP-932](https://cwiki.apache.org/confluence/display/KAFKA/KIP-932%3A+Queues+for+Kafka), [KIP-1150](https://cwiki.apache.org/confluence/display/KAFKA/KIP-1150%3A+Diskless+Topics), [KIP-1163](https://cwiki.apache.org/confluence/display/KAFKA/KIP-1163%3A+Diskless+Core)
- Pulsar — [5.0 발표](https://pulsar.apache.org/blog/2026/10/05/announcing-apache-pulsar-5-0/), [구조](https://pulsar.apache.org/docs/5.0.x/concepts-architecture-overview/), [메시징](https://pulsar.apache.org/docs/5.0.x/concepts-messaging/), [브로커 부하 분산](https://pulsar.apache.org/docs/5.0.x/concepts-broker-load-balancing-concepts/), [서버 배포](https://pulsar.apache.org/docs/5.0.x/deploy-bare-metal/)
- RabbitMQ — [quorum queue](https://www.rabbitmq.com/docs/quorum-queues), [Streams](https://www.rabbitmq.com/docs/streams)
- AWS — [SQS 메시지 한도](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html), [MSK 요금](https://aws.amazon.com/msk/pricing/), [MSK Express](https://docs.aws.amazon.com/msk/latest/developerguide/msk-broker-types-express.html), [MSK FAQ](https://aws.amazon.com/msk/faqs/), [EC2 데이터 전송 요금](https://aws.amazon.com/ec2/pricing/on-demand/)
- 벤치마크 — [Confluent 2020](https://www.confluent.io/blog/kafka-fastest-messaging-system/), [StreamNative 2022](https://streamnative.io/blog/apache-pulsar-vs-apache-kafka-2022-benchmark), [WarpStream](https://www.warpstream.com/blog/warpstream-benchmarks-and-tco)
- 사례와 서비스 현황 — [Grab의 AZ 간 트래픽 절감](https://engineering.grab.com/zero-traffic-cost), [LY Corporation의 Kafka·Pulsar 평가](https://speakerdeck.com/lycorptech_jp/20250609a), [Astra Streaming 종료](https://docs.datastax.com/en/astra-streaming/operations/astream-release-notes.html), [Ursa](https://streamnative.io/ursa)
