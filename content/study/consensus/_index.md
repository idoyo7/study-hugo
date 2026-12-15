---
title: "합의 알고리즘"
linkTitle: "합의 · Raft에서 Meerkat까지"
description: "서버 여러 대가 같은 로그에 합의하는 방법을 네 편으로 따라가는 스터디. 리더에게 맡긴 Raft의 동작과 대가, 리더 없이도 진행하는 QuePaxa, 그 위에 만든 Cloudflare Meerkat, 광역망에서 합의를 버린 Fly.io Corrosion과의 비교를 다룬다."
date: 2026-11-22
lastmod: 2026-11-22
inlineToc: false
weight: 20
comments: false
url: "/study/consensus/"
---

# 합의 알고리즘 — Raft에서 Meerkat까지

서버 여러 대가 하나의 로그에 합의하는 방법을 네 편으로 따라갑니다. 1편은 리더 하나에 일을 맡기는 Raft가 어떻게 동작하고 그 대가가 무엇인지, 2편은 리더를 선택 사항으로 돌린 QuePaxa가 Raft와 어디서 달라지는지를 다룹니다. 3편은 Cloudflare가 QuePaxa로 만든 글로벌 합의 서비스 Meerkat의 구조를, 4편은 광역망에서 합의를 지킨 Meerkat과 합의를 버린 Fly.io Corrosion을 나란히 놓고 봅니다.

## 이 분류에서 찾기 {#section-navigation}

1. [Raft의 합의 과정 — 리더 선출과 로그 복제, 쓰기가 멈추는 조건]({{< relref "/study/consensus/01-raft/index.md" >}}) — term과 RPC, 리더 선출, 로그 복제, 타임아웃과 부분 네트워크 장애
2. [QuePaxa와 Raft의 차이 — 리더의 역할과 슬롯별 합의]({{< relref "/study/consensus/02-quepaxa/index.md" >}}) — 리더를 먼저 정하는 Raft와 슬롯마다 값을 정하는 QuePaxa, 라운드의 네 phase와 예시, 장애 시간축, hedging, 비교 표
3. [Cloudflare의 합의 서비스 Meerkat — QuePaxa로 정하는 읽기와 쓰기의 순서]({{< relref "/study/consensus/03-meerkat/index.md" >}}) — 제어 평면 상태의 요구, 로그 슬롯과 읽기의 선형화, 왕복 비용과 완화, 보고된 시험 결과
4. [Meerkat과 Corrosion — 광역망의 리더 장애와 상태 동기화]({{< relref "/study/consensus/04-wan-failover/index.md" >}}) — 광역망의 Raft 문제, 합의를 지킨 선택과 gossip·CRDT로 간 선택, Corrosion의 장애와 리전 분할

2026-11-22에 Raft 논문과 박사논문, QuePaxa 논문(SOSP 2023), etcd v3.7·Consul v2.1 문서, Cloudflare 블로그를 읽고 정리했습니다. 직접 실험한 결과는 없습니다. 2편은 GeekNews에 소개된 Cloudflare의 글 「Choosing QuePaxa, an unusual consensus algorithm」에서 출발했습니다. 3·4편은 2026-12-15에 Cloudflare의 Meerkat 글 두 편과 Fly.io의 Corrosion 글을 읽고 더했습니다.
