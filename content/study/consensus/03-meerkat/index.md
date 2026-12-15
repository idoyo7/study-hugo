---
title: "03 Cloudflare의 합의 서비스 Meerkat — QuePaxa로 정하는 읽기와 쓰기의 순서"
description: "Cloudflare는 전 세계 데이터센터에서 제어 평면 상태를 일관되게 읽고 쓰기 위해 Meerkat을 개발하고 있다. Meerkat은 선형성이 필요한 읽기도 로그에 기록하므로 읽을 때도 과반의 replica와 통신하는 시간이 든다."
date: 2026-12-15
lastmod: 2026-12-15
inlineToc: false
weight: 3
url: "/study/consensus/03-meerkat/"
---

# 03 · Cloudflare의 합의 서비스 Meerkat — QuePaxa로 정하는 읽기와 쓰기의 순서

> 근거 자료는 Cloudflare 블로그의 [Introducing Meerkat: an experiment in global consensus](https://blog.cloudflare.com/meerkat-introduction/)(2026-07-08)와 [Choosing QuePaxa, an unusual consensus algorithm](https://blog.cloudflare.com/choosing-quepaxa/)(2026-11-11)입니다. 자료 확인 시점은 2026-12-15이며, 직접 실험한 결과는 없습니다. 리더 선출은 1편 [Raft의 합의 과정 — 리더 선출과 로그 복제, 쓰기가 멈추는 조건]({{< relref "/study/consensus/01-raft/index.md" >}})에서, QuePaxa의 라운드와 각 단계(phase), hedging은 2편 [QuePaxa와 Raft의 차이 — 선거 타임아웃과 hedging]({{< relref "/study/consensus/02-quepaxa/index.md" >}})에서 설명합니다.

2020년 Cloudflare의 코어 스위치 한 대에 부분 장애가 생겼습니다. Cloudflare에 따르면 당시 합의 기반 시스템은 데이터를 잃지 않았지만, 장애를 해결할 때까지 쓰기를 처리하지 못했습니다. 대시보드는 6시간 동안 평소보다 80배 느려졌습니다.

Cloudflare는 머신 한 대가 멈추거나 네트워크 링크 하나가 느려져도 세계 어디서든 읽고 쓸 수 있는 합의 서비스를 원했습니다. Cloudflare Research가 이 목적으로 1년 가까이 개발해 2026년 7월에 소개한 실험적 합의 서비스가 Meerkat입니다.

## 전 세계 데이터센터가 공유하는 제어 평면 상태

Cloudflare의 내부 서비스들은 전 세계 330곳 이상의 데이터센터에서 같은 제어 평면(control plane) 상태를 읽고 씁니다. AI 모델 인스턴스가 어디에 있는지 알려 주는 배치 정보나, 지금 어느 머신이 복제 데이터베이스에 쓸 권한을 갖는지 알려 주는 리더 정보가 여기에 속합니다.

데이터베이스에 쓰기를 맡을 머신이 바뀌었다고 해 보겠습니다. 새 리더 정보를 저장한 뒤 다른 대륙에서 조회해도 새 리더가 나와야 합니다. 조회를 받은 서버가 아직 변경을 반영하지 못했더라도 마찬가지입니다.

Cloudflare는 이런 제어 평면 상태를 관리할 서비스에 일관성과 장애 허용 기준을 다음과 같이 정했습니다.

| 요구 | Cloudflare가 정한 기준 |
|---|---|
| 일관성 | 선형성(linearizability). 모든 연산이 실제 선후 관계를 지키며 하나씩 실행된 것처럼 보여야 한다. 쓰기가 끝난 뒤 시작한 읽기는 그 쓰기를 반영한다. 키-값(KV) 저장소는 직렬성(serializability)도 제공한다고 밝힘 |
| 쓰기·읽기 가용성 | 2f+1대 중 f대까지의 장애를 견딘다. 과반이 살아서 서로 통신하고, 클라이언트가 그 과반과 통신할 수 있는 머신 한 대에 접속하면 어느 데이터센터에서든 읽고 쓸 수 있어야 한다 |
| 정확성 | 악의적인 참여자가 없고 버그가 없는 한 최신 상태인 머신끼리는 값이 일치해야 한다. Raft와 마찬가지로 비잔틴 장애는 다루지 않는다 |

## Meerkat 클러스터의 replica와 로그를 읽는 애플리케이션

Meerkat에서 합의에 참여하는 각 서버를 replica라고 부릅니다. 서비스 개발자가 클러스터를 요청하면서 replica를 둘 수 있는 데이터센터를 지정하면 Meerkat이 실제 배치를 정합니다. 각 replica는 클러스터 하나에만 속하며, 같은 클러스터의 나머지 replica 모두와 연결됩니다.

KV 저장소를 예로 들면 클라이언트가 보내는 요청은 값을 쓰는 `put`과 읽는 `get`입니다.

{{< flow src="_flow/1-클러스터-구조.json" />}}

Meerkat의 합의 알고리즘은 로그에 들어갈 이벤트의 순서를 정하고, 이벤트의 내용은 애플리케이션이 해석합니다. 한 replica에서 여러 애플리케이션을 실행할 수 있습니다. KV 저장소는 메모리에 키와 값을 보관하고, 리스(lease) 애플리케이션은 잠금 상태를 관리합니다.

## 뒤처진 replica의 읽기를 선형화하는 로그 슬롯

`put k1 v1`이 끝나고 다른 replica에서 `put k1 v11`까지 마쳤습니다. 이어서 `get k1`을 받은 replica의 메모리에 여전히 `v1`이 있다면 그 값을 바로 돌려줄 수는 없습니다. Meerkat은 최신 값이 필요한 `get`도 로그에 넣어 어느 쓰기까지 반영한 값을 읽을지 정합니다.

로그에서 이벤트 하나가 들어갈 자리를 슬롯(slot)이라고 합니다. 이벤트가 들어갈 마지막 슬롯 하나만 결정 중일 수 있습니다. 어느 replica가 뒤처져 그 슬롯이 아직 비어 있다고 여길 수는 있어도, 두 replica가 같은 슬롯에 서로 다른 이벤트를 기록하기로 결정할 수는 없습니다.

replica Z가 제안한 `put k1 v11`을 과반이 슬롯 3에 기록하기로 결정했습니다. 그 뒤 아직 `put k1 v1`까지만 반영한 replica Y가 `get k1`을 받습니다.

{{< seq src="_seq/2-읽기의-선형화.json" />}}

Y의 KV 저장소가 슬롯 4까지 순서대로 로그를 적용하면 `get k1`의 결과는 `v11`입니다. Y가 과반과 통신하지 못하면 이 읽기를 끝낼 수 없습니다.

## Cloudflare가 Raft 대신 QuePaxa를 고른 이유

Raft에서는 과반이 서로 통신할 수 있어도 리더가 멈추면 새 리더를 뽑을 때까지 쓰기가 막힙니다. 과부하나 네트워크 지연으로 리더가 느려져도 다른 replica가 대신 쓰기를 진행할 수 없습니다. Cloudflare는 자사 Raft 기반 시스템에서 리더를 쓸 수 없어 여러 차례 장애를 겪었다고 밝힙니다.

광역망에서는 리더의 응답이 늦을 때 얼마나 기다릴지도 정하기 어렵습니다. 너무 짧게 기다리면 통신 지연만으로도 선거가 반복되고, 길게 기다리면 리더가 멈췄을 때 대응이 늦어집니다. Cloudflare의 설명에 따르면 Raft의 선거 타임아웃은 흔히 왕복 시간의 5~10배입니다. 지구 반대편까지 왕복에 수백 ms가 걸리면 리더 장애를 감지하는 데만 1초 정도 걸릴 수 있습니다.

Meerkat이 쓰는 QuePaxa에서는 어느 replica든 리더 교체를 기다리지 않고 다음 슬롯의 합의를 진행할 수 있습니다. 여러 replica가 동시에 제안해도 서로의 제안을 받아들여 하나의 값으로 모일 수 있습니다. Cloudflare는 비동기 네트워크와 특정 replica의 연결을 겨냥한 공격 조건에서 QuePaxa 논문 저자들이 Raft와 Multi-Paxos보다 약 10배 높은 처리량을 보고한 점도 선택 근거로 꼽습니다.

## 광역망에서 읽기와 쓰기에 드는 왕복 비용

QuePaxa가 리더를 두는 이유는 조건이 좋을 때 왕복 한 번으로 슬롯의 값을 결정할 수 있기 때문입니다. 리더가 아닌 replica가 제안하면 보통 왕복 세 번이 걸립니다. 어느 쪽이든 결정을 알리는 broadcast가 한 번 더 필요하고, 여러 replica가 동시에 제안하면 왕복 횟수가 더 늘어날 수 있습니다.

리더에게 먼저 제안할 시간을 주고 다른 replica도 같은 요청을 제안할 수 있게 하는 방식이 hedging입니다. 논문에서는 리더가 아닌 replica가 잠깐 기다립니다. Cloudflare는 네트워크로 오가는 메시지를 줄이려고 클라이언트가 그만큼 기다린 뒤 다른 replica에도 요청을 보내도록 구현했으며, 효과는 같다고 설명합니다.

슬롯의 값을 결정하는 데 걸리는 시간은 처음 제안한 replica와 과반 사이의 통신 지연에 비례합니다. 과반이 멀리 떨어져 있으면 로그에 들어가는 `get`도 `put`처럼 늦어집니다. Cloudflare가 제시한 완화 방법은 다음과 같습니다.

| 방법 | 효과와 조건 |
|---|---|
| replica를 가까이 배치 | 왕복 시간이 짧아진다. 전 세계에 replica를 분산할 필요가 없는 서비스에만 해당한다 |
| 쓰기 배치(batch) | 10ms 동안 들어온 쓰기 10개를 제안 하나로 묶어 처리량을 높인다 |
| 로컬 읽기 | 최신 값이 필요 없으면 합의 없이 어느 replica에서든 로컬 값을 읽는다. 값이 오래됐어도 같은 로그의 앞부분을 반영한다 |
| 연산 묶음 | 읽은 뒤 값이 바뀌지 않았을 때만 쓰는 compare-and-swap 같은 조건부 쓰기나 일반 트랜잭션을 합의 한 번에 처리한다 |

전 세계에 replica를 분산하면 과반과 통신하는 데 드는 시간은 여전히 남습니다. Cloudflare는 Meerkat을 데이터베이스 같은 범용 데이터 시스템용으로 설계하지 않았으며, 당분간은 변경이 드물고 일관성이 꼭 필요한 소량의 제어 평면 정보를 맡기기에 적합하다고 봅니다.

## Cloudflare가 보고한 Meerkat 시험 결과

아래 수치는 모두 Cloudflare의 자체 평가입니다. Cloudflare는 벤치마크를 후속 글에서 공개하겠다고 밝혔습니다.

| 시점 | 조건 | 결과 |
|---|---|---|
| 2026-07 글 | 전 세계에 replica를 최대 50개까지 분산한 개념 검증 클러스터 | 리더 장애가 반복돼도 클러스터가 계속 동작했고 오류율은 늘지 않았다고 보고 |
| 2026-11 글 | 거의 모든 대륙에 서버를 둔 평가 | 전체 결정의 95% 이상을 리더가 phase 0에서 처리 |
| 2026-11 글 | phase 0에서 결정하지 못한 경우 | 처리율이 잠깐 평소의 최대 3분의 1까지 떨어짐. 결정에 왕복 세 번이 필요했다는 신호 |
| 2026-11 글 | 리더 장애 | 결정 속도가 평소의 약 65%로 떨어졌다가 장애 1분 뒤 리더를 교체하자 100%로 회복. 완전히 멈춘 적은 없었다고 보고 |

Cloudflare는 클러스터를 가동하면서 리더를 맡을 replica를 바꾸기도 수월하다고 설명합니다. 잠시 최적의 위치에 있지 않은 replica가 리더를 맡더라도 다른 replica가 계속 합의를 진행할 수 있기 때문입니다.

## 운영 배포 전에 남은 과제

2026-12 기준 Meerkat은 아직 운영 환경에 배포되지 않았고, 당분간 Cloudflare 내부에서만 쓸 예정입니다. Cloudflare는 자사가 아는 한 Meerkat이 QuePaxa를 전 지구 규모로 배포하는 첫 산업 사례가 될 것으로 봅니다. QuePaxa가 Raft나 Paxos만큼 운영에서 검증되지 않았다는 점도 인정합니다.

논문의 QuePaxa는 한 번 멈춘 머신이 다시 합의에 참여하지 않는 crash-stop을 가정합니다. Cloudflare는 장애 뒤 머신이 다시 시작해 합의에 참여하는 crash recovery를 지원하도록 QuePaxa를 확장하고 있다고 밝혔습니다.

Cloudflare는 QuePaxa의 Rust 구현과 Meerkat 전체를 정형 검증하고, 결정적 시뮬레이션 테스트와 장애 주입 테스트를 진행 중입니다. 후속 글에서는 검증 방법과 부트스트랩, 클러스터 관리, 최적의 replica 배치를 다룰 예정이며 동료 심사용 원고도 준비 중이라고 밝혔습니다.

4편 [Meerkat과 Corrosion — 광역망의 리더 장애와 상태 동기화]({{< relref "/study/consensus/04-wan-failover/index.md" >}})에서는 광역망에서 Meerkat과 합의 없이 상태를 전파하는 Fly.io의 Corrosion이 장애에 대응하는 방식을 비교합니다.

## 참고 자료

- Cloudflare, [Introducing Meerkat: an experiment in global consensus](https://blog.cloudflare.com/meerkat-introduction/) (2026-07-08)
- Cloudflare, [Choosing QuePaxa, an unusual consensus algorithm](https://blog.cloudflare.com/choosing-quepaxa/) (2026-11-11)
- Tennage 외, [QuePaxa: Escaping the Tyranny of Timeouts in Consensus](https://bford.info/pub/os/quepaxa/quepaxa.pdf) (SOSP 2023)
- Cloudflare, [A Byzantine failure in the real world](https://blog.cloudflare.com/a-byzantine-failure-in-the-real-world/) (2020)
- Marc Brooker, [약한 일관성의 위험에 관한 글](https://brooker.co.za/blog/2025/11/18/consistency.html) (2025-11-18)
