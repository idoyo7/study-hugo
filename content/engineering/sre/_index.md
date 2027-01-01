---
title: "SRE"
date: 2026-11-01
lastmod: 2027-01-01
weight: 50
comments: false
cascade:
  type: docs
url: "/sre/"
linkTitle: "SRE"
---

# SRE

## 이 분류에서 찾기 {#section-navigation}

- [01 SRE는 운영 문제를 어떻게 엔지니어링으로 푸는가]({{< relref "/engineering/sre/01-what-is-sre/index.md" >}})
- [02 AI가 장애를 해결할 때 SRE는 어디서 경험을 쌓나]({{< relref "/engineering/sre/02-ai-deskilling-sres/index.md" >}})
- [03 USE Method로 느린 서비스의 자원 병목 좁히기]({{< relref "/engineering/sre/03-use-method/index.md" >}})
- [04 RED Method로 요청량·실패·지연을 함께 읽는 기준]({{< relref "/engineering/sre/04-red-method/index.md" >}})
- [05 Four Golden Signals로 사용자 영향과 한계 읽기]({{< relref "/engineering/sre/05-four-golden-signals/index.md" >}})
- [Google SRE Book 요약]({{< relref "/engineering/sre/sre-book/_index.md" >}})
- [Google SRE Book 2판]({{< relref "/engineering/sre/sre-book-2e/_index.md" >}})

사이트 신뢰성 엔지니어링(SRE)은 소프트웨어로 서비스를 안정적으로 운영하는 방법을 다룹니다. 01편에서는 신뢰성 목표와 일하는 방식을, 02편에서는 AI가 장애 대응을 맡을 때의 숙련과 학습을 살펴봅니다. 03~05편은 자원과 서비스의 상태를 파악하는 USE·RED·Four Golden Signals를 각각 설명합니다. 이 분야의 출발점이 된 책을 장별로 읽고 싶다면 [Google SRE Book 요약]({{< relref "/engineering/sre/sre-book/_index.md" >}})에서 34개 장과 부록을 짧은 글로 볼 수 있습니다. 10년 만에 새로 나온 판에서 달라진 주제는 [Google SRE Book 2판]({{< relref "/engineering/sre/sre-book-2e/_index.md" >}})에 모았습니다.

| 문서 | 한 줄 요약 |
|------|-----------|
| [01 SRE는 운영 문제를 어떻게 엔지니어링으로 푸는가]({{< relref "/engineering/sre/01-what-is-sre/index.md" >}}) | SLI·SLO·오류 예산으로 목표를 정하고, 장애 대응과 반복 작업을 설계·자동화 개선으로 이어 가는 방법 |
| [02 AI가 장애를 해결할 때 SRE는 어디서 경험을 쌓나]({{< relref "/engineering/sre/02-ai-deskilling-sres/index.md" >}}) | AI로 인한 숙련 저하의 우려와 반론, 계속 익혀야 할 기술, 학습 기회를 남기는 훈련과 조직의 역할 |
| [03 USE Method로 느린 서비스의 자원 병목 좁히기]({{< relref "/engineering/sre/03-use-method/index.md" >}}) | Brendan Gregg의 자원별 사용률·포화·오류 점검과 Linux 지표 해석, 병목 후보를 검증하는 과정 |
| [04 RED Method로 요청량·실패·지연을 함께 읽는 기준]({{< relref "/engineering/sre/04-red-method/index.md" >}}) | Tom Wilkie의 요청량·실패·처리 시간 관점과 서비스별 계측 범위, Prometheus 쿼리 예시 |
| [05 Four Golden Signals로 사용자 영향과 한계 읽기]({{< relref "/engineering/sre/05-four-golden-signals/index.md" >}}) | Google SRE Book의 지연·트래픽·오류·포화도를 장애 조사와 SLO 경보에 연결하는 방법 |
| [Google SRE Book 요약]({{< relref "/engineering/sre/sre-book/_index.md" >}}) | 오류 예산과 SLO, 온콜, 과부하, 분산 합의, 팀 운영까지 원서 34개 장과 부록의 장별 요약 |
| [Google SRE Book 2판]({{< relref "/engineering/sre/sre-book-2e/_index.md" >}}) | 10년 만에 새로 나온 2판의 새 주제. 플랫폼 엔지니어링, 사용자 여정 SLO, STAMP, SRE를 돕는 AI |
