---
title: "01 Raft의 합의 과정 — 리더 선출과 로그 복제, 쓰기가 멈추는 조건"
description: "Raft는 리더가 바뀌어도 이미 확정한 명령의 순서를 지킨다. 기본 Raft에서는 서버 과반이 서로 통신할 수 있어도 선거가 반복돼 쓰기가 멈출 수 있다."
date: 2026-11-22
lastmod: 2026-11-22
inlineToc: false
weight: 1
url: "/study/consensus/01-raft/"
---

# 01 · Raft의 합의 과정 — 리더 선출과 로그 복제, 쓰기가 멈추는 조건

> 「합의 알고리즘」 1편입니다. Raft 논문 확장판(Ongaro·Ousterhout, 2014)과 Ongaro의 박사논문, 2026-11-22에 확인한 etcd v3.7·Consul v2.1 문서를 바탕으로 합니다. 실험 수치는 논문에서 인용했으며 직접 실험하지 않았습니다. 다음 편은 [QuePaxa와 Raft의 차이 — 선거 타임아웃과 hedging]({{< relref "/study/consensus/02-quepaxa/index.md" >}})입니다.

## 명령의 순서를 기록하는 복제 로그

etcd의 리더가 멈추면 새 리더를 뽑는 동안 쓰기도 멈춥니다. 이때도 클라이언트가 이미 성공 응답을 받은 쓰기는 새 리더의 로그에 남아 있어야 합니다.

각 서버에서 명령을 실행해 상태를 갱신하는 부분을 상태 머신이라고 합니다. 같은 입력에 늘 같은 결과를 내는 결정적 상태 머신이라면, 여러 서버가 같은 명령을 같은 순서로 실행했을 때 모두 같은 상태에 도달합니다.

서버마다 이 명령들을 순서대로 기록해 둔 것이 복제 로그입니다. Raft는 서버들이 로그의 어느 위치에 어떤 명령을 확정할지 합의하는 알고리즘입니다.

| 시스템 | Raft를 쓰는 자리 |
|---|---|
| etcd | 키-값 저장소 전체. Kubernetes의 상태 저장소 |
| Consul | 서버 에이전트 사이의 합의 |
| CockroachDB, TiKV | 데이터 범위(range, Region)마다 Raft 그룹 하나 |
| Kafka KRaft | 메타데이터 쿼럼. Kafka 4.0부터 ZooKeeper 없이 동작 |
| ClickHouse Keeper | NuRaft 구현. 이 사이트의 [Keeper 글]({{< relref "/observability/hyperdx/design/05-keeper/index.md" >}}) 참고 |

## 강한 리더의 역할과 term·RPC

Paxos에서 제안자는 번호를 붙여 prepare를 보냅니다. 과반이 그보다 낮은 번호의 제안을 거절하겠다고 약속하면 accept로 수락을 요청합니다. Lamport는 「Paxos Made Simple」에서 두 제안자가 번갈아 번호를 높이면 서로의 accept를 계속 막을 수 있어, 한 제안자만 제안을 시도하도록 정해야 한다고 설명합니다.

Raft 저자들은 이해하기 쉬운 설계를 최우선 목표로 삼아 리더 선출·로그 복제·안전성을 나눴습니다. 리더 선출을 합의 절차에 포함하고 로그의 각 항목인 엔트리가 리더에서 다른 서버로만 흐르게 했습니다. 논문이 말하는 강한 리더입니다.

서버는 팔로워로 시작해 선거에 나서면 후보가 되고, 당선되면 리더가 됩니다. 평소에는 리더 한 대가 클라이언트 요청을 처리합니다. 팔로워는 먼저 요청을 보내지 않고 리더와 후보의 요청에 응답합니다.

Raft는 선거로 시작하는 구간마다 차례로 번호를 붙입니다. 이 구간을 term이라고 하며, 당선자가 없으면 리더 없이 그 term이 끝납니다. 서버들은 원격 프로시저 호출(RPC)을 주고받을 때마다 term을 교환합니다. 더 큰 term을 본 서버는 자기 term을 갱신하고, 리더나 후보였다면 즉시 팔로워로 돌아갑니다. 이때 term은 낡은 리더를 가려내는 논리 시계 역할을 합니다.

| RPC | 보내는 쪽 | 주요 인자 | 받는 쪽이 거절하는 경우 |
|---|---|---|---|
| RequestVote | 후보 | term, candidateId, lastLogIndex, lastLogTerm | 후보의 term이 낮을 때, 이번 term에 이미 다른 후보에게 투표했을 때, 후보의 로그가 자기 로그보다 오래됐을 때 |
| AppendEntries | 리더 | term, leaderId, prevLogIndex, prevLogTerm, entries[], leaderCommit | 리더의 term이 낮을 때, prevLogIndex 위치에 엔트리가 없거나 그 엔트리의 term이 prevLogTerm과 다를 때 |

리더는 보낼 엔트리가 없어도 주기적으로 빈 AppendEntries를 보냅니다. 리더가 살아 있음을 알리는 heartbeat입니다. 서버는 현재 term인 currentTerm, 투표한 후보인 votedFor, 로그의 변경 사항을 RPC에 응답하기 전에 디스크에 기록해야 합니다.

## 과반의 표와 무작위 선거 타임아웃

팔로워는 선거 타임아웃 동안 현재 리더의 AppendEntries를 받지 못하고 다른 후보에게 표도 주지 않았다면 선거에 나섭니다. 후보는 자신에게 투표한 뒤 나머지 서버에 RequestVote를 병렬로 보냅니다.

{{< seq src="_seq/1-리더-선출.json" />}}

각 서버는 같은 term에 투표 조건을 만족한 첫 후보에게만 표를 줍니다. 후보가 여럿이면 각 서버가 어느 후보의 요청을 먼저 받느냐에 따라 선거 결과가 달라집니다.

{{< seq src="_seq/4-표가-갈리는-선거.json" />}}

이렇게 표가 나뉘는 일(split vote)이 반복되지 않도록 각 서버는 일정 범위에서 선거 타임아웃을 무작위로 뽑습니다. 논문이 예로 든 범위는 150~300ms입니다. 대개 한 서버가 먼저 선거에 나서서 다른 서버의 타임아웃이 끝나기 전에 당선됩니다. 후보도 선거를 시작할 때마다 타임아웃을 새로 뽑습니다.

## 로그 복제와 불일치 복구

리더는 클라이언트의 명령을 받으면 자기 로그 끝에 엔트리를 추가합니다. 엔트리에는 명령과 그 명령을 받은 시점의 term, 로그에서 위치를 나타내는 index가 들어갑니다. 다음은 리더가 AppendEntries를 병렬로 보내 명령을 확정하는 커밋 과정입니다.

{{< seq src="_seq/2-로그-복제.json" />}}

리더는 클라이언트에 응답한 뒤에도 뒤처진 팔로워에게 복제를 계속 시도합니다. 이후 AppendEntries에는 마지막으로 커밋한 index를 실어 팔로워에게 어디까지 실행해도 되는지 알립니다.

리더가 바뀌면 팔로워의 로그에는 엔트리가 빠져 있거나 이전 리더가 커밋하지 못한 엔트리가 남아 있을 수 있습니다. 새 리더는 팔로워마다 다음에 보낼 index를 기억합니다. 팔로워가 prevLogIndex·prevLogTerm 검사에서 요청을 거절하면 리더는 보낼 index를 하나씩 낮춰 두 로그가 일치하는 지점을 찾습니다. 팔로워는 그 뒤 처음 충돌하는 엔트리부터 끝까지 지우고 리더가 보낸 엔트리를 덧붙입니다.

## 투표와 커밋으로 지키는 로그의 안전성

커밋 시점에 엔트리를 저장한 과반과 새 리더에게 투표한 과반에는 적어도 한 서버가 겹칩니다. 이때 투표자는 자기보다 오래된 로그를 가진 후보에게 표를 주지 않습니다. 어느 로그가 더 최신인지는 마지막 엔트리의 term부터 비교해 판단합니다. term이 큰 쪽이 더 최신이고, term이 같을 때만 더 긴 로그를 최신으로 봅니다.

Raft 논문 Figure 8에는 이전 term의 미커밋 엔트리를 새 리더가 과반에 복제한 뒤에도 다른 리더가 덮어쓰는 예가 나옵니다. 그 엔트리가 없는 후보라도 마지막 엔트리의 term이 더 크면 선거에서 이길 수 있기 때문입니다.

그래서 리더는 자기 term에 만든 엔트리만 복제본 수를 근거로 커밋합니다. 이때 그 앞에 있는 이전 term의 엔트리도 함께 커밋됩니다. 새 리더가 term을 시작할 때 실행할 명령이 없는 no-op 엔트리를 커밋하는 이유입니다.

Raft는 서버가 프로토콜을 벗어나 임의로 행동하지 않는 비비잔틴 장애를 가정합니다. 논문은 이 조건에서 다음 안전성(safety) 속성이 항상 성립한다고 적습니다.

| 속성 | 뜻 |
|---|---|
| Election Safety | 한 term에 리더는 최대 하나 |
| Leader Append-Only | 리더는 자기 로그의 엔트리를 덮어쓰거나 지우지 않고 덧붙이기만 함 |
| Log Matching | 두 로그에 index와 term이 같은 엔트리가 있으면 그 index까지 모든 엔트리가 같음 |
| Leader Completeness | 커밋된 엔트리는 이후 모든 term의 리더 로그에 있음 |
| State Machine Safety | 한 서버가 어떤 index의 엔트리를 적용했다면 다른 서버는 그 index에 다른 엔트리를 적용하지 않음 |

## 멤버십 변경·스냅샷·읽기

서버 구성이 달라지면 과반의 기준도 달라집니다. Raft 논문의 joint consensus는 기존 구성과 새 구성에서 각각 과반의 동의를 얻는 과도기를 둡니다. Ongaro는 박사논문에서 한 번에 서버 한 대씩 바꾸는 방식을 권합니다.

각 서버는 로그가 끝없이 자라지 않도록 커밋한 구간을 스냅샷으로 남기고 해당 로그를 버립니다. 뒤처진 팔로워가 이미 버린 엔트리를 필요로 하면 리더는 InstallSnapshot으로 스냅샷을 보냅니다.

ReadIndex로 읽을 때 리더는 현재 term의 엔트리가 커밋되면 그때까지 커밋한 마지막 index를 기억합니다. 과반과 heartbeat를 주고받고 상태 머신이 그 위치까지 명령을 적용한 뒤 읽기를 실행합니다. lease는 시계 오차에 상한이 있다고 가정하고 일정 시간 동안 매번 과반에 확인하는 절차를 생략합니다.

## 리더에 의존하는 대가

Raft 논문은 안전성이 타이밍에 의존해서는 안 되지만 가용성은 타이밍에 의존할 수밖에 없다고 적습니다. 새 명령에 계속 합의할 수 있는 성질인 liveness는 리더를 안정적으로 유지하고 필요할 때 교체할 수 있어야 성립합니다.

### 리더 장애 뒤 쓰기가 멈추는 시간

논문은 합의가 계속 진행되기 위한 시간 조건을 `broadcastTime ≪ electionTimeout ≪ MTBF`로 나타냅니다. broadcastTime은 한 서버가 나머지 모든 서버에 RPC를 병렬로 보내 응답을 받기까지 걸리는 평균 시간입니다. 선거 타임아웃(electionTimeout)은 이 시간보다 대략 10배 길고, 서버 한 대의 평균 장애 간격(MTBF)보다는 훨씬 짧아야 한다는 설명입니다.

리더가 멈추면 대략 선거 타임아웃만큼 시스템을 쓸 수 없다고 논문은 적습니다. §9.3의 실험에서 저자들은 서버마다 로그 길이를 다르게 하고 리더가 동시에 heartbeat를 보낸 직후 리더를 멈춰 선출에 불리한 조건을 만들었습니다.

| 출처 | 조건 | 수치 |
|---|---|---|
| Raft 논문 §9.3 (2014) | 5대, broadcast time 약 15ms, 타임아웃 150~150ms(무작위 없음) | 선출에 계속 10초 넘게 걸림 |
| 같은 실험 | 타임아웃 150~155ms | 중단 시간 중앙값 287ms |
| 같은 실험 | 타임아웃 12~24ms | 평균 35ms, 최장 152ms. 더 낮추면 불필요한 리더 교체 발생 |
| etcd v3.7 문서 | 기본값 | heartbeat 간격 100ms, 선거 타임아웃 1000ms |
| etcd v3.7 문서 | 권장 | 선거 타임아웃은 멤버 간 왕복 시간의 10배 이상, 상한 50초(전 지구 배치용) |
| Consul v2.1 문서 | 기본값(`raft_multiplier` 5) | heartbeat 타임아웃·선거 타임아웃 각각 5000ms. 운영 환경에는 `raft_multiplier` 1 권장 |

### 광역망에서의 선거 타임아웃 딜레마

팔로워 입장에서는 리더가 멈춰도, 네트워크가 잠깐 느려져도 제때 heartbeat가 오지 않습니다. 타임아웃을 줄이면 실제 장애를 빨리 감지하지만 지연을 장애로 오인하기도 쉽습니다. Consul 문서는 지연이 큰 환경에서 타임아웃을 짧게 잡으면 리더가 자주 바뀔 수 있다고 적습니다.

etcd 문서가 예로 든 미국과 일본 사이의 왕복 시간(RTT)은 350~400ms입니다. 여기에 문서의 권장 배수를 적용하면 선거 타임아웃은 초 단위가 됩니다. 오판을 피하려고 타임아웃을 늘릴수록 실제 리더 장애 뒤에 쓰기가 멈추는 시간도 길어집니다.

### 선거 전의 PreVote와 리더의 CheckQuorum

클러스터에서 빠졌거나 네트워크 분할로 고립된 서버는 heartbeat를 받지 못해 혼자서도 term을 계속 올릴 수 있습니다. 이 큰 term이 다른 서버에 전해지면 정상적으로 쓰기를 처리하던 리더도 물러납니다.

PreVote는 선거에 나설 서버가 term을 올리기 전에 과반의 투표 의향을 확인하는 절차입니다. 투표자는 후보의 로그가 자기 로그만큼 최신이고 최소 선거 타임아웃 동안 유효한 리더의 heartbeat를 받지 않았을 때 동의합니다. Ongaro가 박사논문 §9.6에서 제안했고, etcd는 v3.5부터 기본으로 켭니다.

CheckQuorum은 리더가 과반과 여전히 통신할 수 있는지 확인하는 절차입니다. 선거 타임아웃 동안 과반과 heartbeat를 주고받지 못한 리더는 스스로 물러납니다. etcd v3.7.4는 CheckQuorum을 켠 상태로 고정합니다.

### 과반이 서로 통신할 수 있는 부분 네트워크 장애

Cloudflare의 사후 보고에 따르면 2020-11-02에 스위치 한 대가 6분 동안 일부 패킷만 전달했습니다. etcd 노드 하나는 리더와 끊겼지만 다른 노드와는 통신할 수 있었습니다. Cloudflare는 이 노드가 선거를 반복해서 시작했고 스위치가 회복될 때까지 etcd 클러스터가 읽기 전용이었다고 보고했습니다.

그사이 데이터베이스의 동기 복제본이 primary로 승격됐고, 복제본을 재구축하는 과정에서 인증 데이터베이스의 primary에 과부하가 걸렸습니다. API와 대시보드의 가용성 저하는 6시간 33분 동안 이어졌고 대시보드는 최대 80배 느려졌습니다.

당시 etcd 버전과 PreVote·CheckQuorum 설정은 보고에 나오지 않습니다. Cloudflare는 후기에서 이 네트워크 장애를 Byzantine fault보다 메시지 전달이 누락되는 omission fault로 보는 편이 적절하다고 정정했습니다.

이 장애를 계기로 Howard와 Abraham은 2020년 글에서 기본 Raft가 과반의 연결을 유지하고도 안정된 리더를 세우지 못하는 예를 들었습니다. 서버 5대 가운데 S1·S2·S3은 서로 연결돼 있고, S4는 S2와만, S5는 S3과만 연결돼 있습니다. 처음 리더는 S3입니다.

{{< seq src="_seq/3-부분-분할의-선거-반복.json" />}}

S1·S2·S3 가운데 누가 새 리더가 되어도 S4와 S5 중 적어도 한 대는 리더와 끊겨 있어 같은 일이 반복됩니다.

PreVote만으로는 진행이 막히는 경우가 남습니다. 두 사람이 든 다른 예에서는 S5가 멈추고, 연결이 끊기기 전에 리더로 뽑힌 S4는 S2와만 통신합니다. S4는 과반에 로그를 복제할 수 없지만 S2는 여전히 S4의 heartbeat를 받습니다. S2가 PreVote를 거절하면 S1과 S3만으로는 과반을 채울 수 없습니다. CheckQuorum이 있으면 S4가 스스로 물러납니다.

Howard와 Abraham은 PreVote와 CheckQuorum을 함께 쓰면 자신들이 다룬 링크 단절 모델에서 liveness가 보장된다고 결론 내립니다. 이때의 보장은 타이밍 가정이 성립하는 구간에서 안정된 리더가 생긴다는 뜻으로 해석할 수 있습니다.

리더가 실제로 멈췄을 때도, 팔로워가 지연을 장애로 오인했을 때도 쓰기가 멈출 수 있다는 점이 2편 [QuePaxa와 Raft의 차이 — 선거 타임아웃과 hedging]({{< relref "/study/consensus/02-quepaxa/index.md" >}})의 출발점입니다.

## 참고 자료

- Ongaro·Ousterhout, [In Search of an Understandable Consensus Algorithm (Extended Version)](https://raft.github.io/raft.pdf) (2014)
- Ongaro, [Consensus: Bridging Theory and Practice](https://web.stanford.edu/~ouster/cgi-bin/papers/OngaroPhD.pdf) (박사논문, 2014)
- Lamport, [Paxos Made Simple](https://lamport.azurewebsites.net/pubs/paxos-simple.pdf) (2001)
- etcd v3.7 [Tuning](https://etcd.io/docs/v3.7/tuning/), Consul [서버 성능 문서](https://developer.hashicorp.com/consul/docs/reference/architecture/server)
- Howard·Abraham, [Raft does not Guarantee Liveness in the face of Network Faults](https://decentralizedthoughts.github.io/2020-12-12-raft-liveness-full-omission/) (2020-12-12)
- Cloudflare, [A Byzantine failure in the real world](https://blog.cloudflare.com/a-byzantine-failure-in-the-real-world/) (2020-11-27)
