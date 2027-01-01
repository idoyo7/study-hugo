---
title: "Google SRE Book 2판"
description: "Google이 10년 만에 새로 쓴 SRE Book 2판이 무엇을 다루는지 공개 자료로 정리했습니다. 신뢰성의 가치와 플랫폼 엔지니어링, 사용자 여정 중심 SLO, STAMP, 장애 대응을 돕는 AI까지 1판과 달라진 주제를 살펴봅니다."
date: 2027-01-01
weight: 7
comments: false
url: "/sre/sre-book-2e/"
linkTitle: "Google SRE Book 2판"
---

# Google SRE Book 2판

## 이 분류에서 찾기 {#section-navigation}

- [01 처음부터 다시 쓴 SRE Book 2판과 1판의 쓸모]({{< relref "/engineering/sre/sre-book-2e/01-why-second-edition/index.md" >}})
- [02 가동률로 다 설명할 수 없는 신뢰성의 가치]({{< relref "/engineering/sre/sre-book-2e/02-value-of-reliability/index.md" >}})
- [03 개발팀의 운영 부담을 줄이는 플랫폼 엔지니어링]({{< relref "/engineering/sre/sre-book-2e/03-platform-engineering/index.md" >}})
- [04 SRE 조직을 짤 때 운영 책임을 나누는 법]({{< relref "/engineering/sre/sre-book-2e/04-sre-team-structure/index.md" >}})
- [05 장애 등급표에서 시작하는 사용자 여정 SLO]({{< relref "/engineering/sre/sre-book-2e/05-user-journey-slo/index.md" >}})
- [06 장애 대응이 빨라져도 MTTR이 늘어나는 이유]({{< relref "/engineering/sre/sre-book-2e/06-incident-response/index.md" >}})
- [07 장애 원인을 하나로 좁히지 않는 STAMP]({{< relref "/engineering/sre/sre-book-2e/07-stamp-stpa-cast/index.md" >}})
- [08 SRE가 AI에 롤백을 맡기는 조건]({{< relref "/engineering/sre/sre-book-2e/08-ai-for-sre/index.md" >}})
- [09 AI 시대의 SRE, 작은 변경과 큰 롤백]({{< relref "/engineering/sre/sre-book-2e/09-sre-at-tipping-point/index.md" >}})

{{< callout type="info" >}}
**근거 자료와 범위**

- 원서: Site Reliability Engineering, 2nd Edition (Betsy Beyer, Chris Jones, Christof Leng, David Huska, Jennifer Petoff, Niall Richard Murphy 엮음, O'Reilly) · [Google의 책 소개](https://sre.google/books/)
- 2판 본문은 유료 도서라 이 분류의 글은 장별 요약이 아닙니다. 편집자들의 공개 대담, Google이 무료로 공개한 글과 보고서, [2판 서평](https://blog.outsider.ne.kr/1824)에서 확인되는 내용을 주제별로 정리했습니다.
- 글마다 근거로 쓴 자료를 머리에 적었습니다. 장의 구성과 정확한 서술은 원서에서 확인하시기 바랍니다.
{{< /callout >}}

2판은 2016년 1판을 고쳐 쓴 책이 아닙니다. 편집진은 처음부터 새로 썼고, 1판을 대신하기보다 함께 읽을 책으로 소개합니다. 로드 밸런싱이나 분산 cron 같은 구현 설명이 줄고 조직과 문화, 플랫폼, 안전 공학, AI가 그 자리에 들어왔습니다.

SRE를 처음 접한다면 [1판 요약]({{< relref "/engineering/sre/sre-book/_index.md" >}})에서 시작하는 편이 좋습니다. 무엇이 달라졌는지부터 알고 싶다면 1편을, AI가 장애 대응을 어디까지 맡는지 궁금하다면 8편과 9편을 먼저 읽어도 됩니다.

## 글 목록 {#articles}

| 글 | 다루는 내용 |
|---|---|
| [01 처음부터 다시 쓴 SRE Book 2판과 1판의 쓸모]({{< relref "/engineering/sre/sre-book-2e/01-why-second-edition/index.md" >}}) | SRE Book 전면 개정의 배경과 두 판을 골라 읽는 기준 |
| [02 가동률로 다 설명할 수 없는 신뢰성의 가치]({{< relref "/engineering/sre/sre-book-2e/02-value-of-reliability/index.md" >}}) | 사용자 경험과 운영비 증가 속도로 판단하는 신뢰성 투자 |
| [03 개발팀의 운영 부담을 줄이는 플랫폼 엔지니어링]({{< relref "/engineering/sre/sre-book-2e/03-platform-engineering/index.md" >}}) | 골든 패스와 시프트 다운으로 신뢰성을 갖추는 플랫폼 설계 |
| [04 SRE 조직을 짤 때 운영 책임을 나누는 법]({{< relref "/engineering/sre/sre-book-2e/04-sre-team-structure/index.md" >}}) | 첫 SRE의 우선순위와 팀 구성, 서비스별 온콜 분담 |
| [05 장애 등급표에서 시작하는 사용자 여정 SLO]({{< relref "/engineering/sre/sre-book-2e/05-user-journey-slo/index.md" >}}) | 사용자 여정별 SLO의 성공 기준과 관측 플랫폼의 역할 |
| [06 장애 대응이 빨라져도 MTTR이 늘어나는 이유]({{< relref "/engineering/sre/sre-book-2e/06-incident-response/index.md" >}}) | MTTR의 한계, 장애 선언과 완화, IRT와 회복적 책임 |
| [07 장애 원인을 하나로 좁히지 않는 STAMP]({{< relref "/engineering/sre/sre-book-2e/07-stamp-stpa-cast/index.md" >}}) | STAMP의 제어 구조와 Google의 STPA·CAST 활용 사례 |
| [08 SRE가 AI에 롤백을 맡기는 조건]({{< relref "/engineering/sre/sre-book-2e/08-ai-for-sre/index.md" >}}) | 경보 보강부터 자율 완화까지 AI의 권한과 안전장치 |
| [09 AI 시대의 SRE, 작은 변경과 큰 롤백]({{< relref "/engineering/sre/sre-book-2e/09-sre-at-tipping-point/index.md" >}}) | AI로 빨라진 배포와 롤백의 위험, 자동화의 역설 |

## 2판의 장과 관련 글 {#chapter-map}

2판의 23개 장과 이어지는 글입니다. 2판 글은 각 장의 일부 주제만 다룹니다. 5장과 14~16장, 20장은 공개된 내용이 적어 2판 글로 다루지 않았습니다. 1판에 비슷한 주제가 있으면 그 글로 연결했습니다.

| 2판의 장 | 2판 글 | 1판 글 |
|---|---|---|
| 1. Introduction: Modeling What We Do and Why | [02]({{< relref "/engineering/sre/sre-book-2e/02-value-of-reliability/index.md" >}}) | [1장]({{< relref "/engineering/sre/sre-book/01-introduction/index.md" >}}) |
| 2. The Value of Reliability | [02]({{< relref "/engineering/sre/sre-book-2e/02-value-of-reliability/index.md" >}}) | [3장]({{< relref "/engineering/sre/sre-book/03-embracing-risk/index.md" >}}) |
| 3. Trends in Production | [02]({{< relref "/engineering/sre/sre-book-2e/02-value-of-reliability/index.md" >}}), [03]({{< relref "/engineering/sre/sre-book-2e/03-platform-engineering/index.md" >}}) | [2장]({{< relref "/engineering/sre/sre-book/02-production-environment/index.md" >}}) |
| 4. The Cultural Context of SRE | [02]({{< relref "/engineering/sre/sre-book-2e/02-value-of-reliability/index.md" >}}) | [15장]({{< relref "/engineering/sre/sre-book/15-postmortem-culture/index.md" >}}) |
| 5. SRE Hiring, Training, and Career Management | — | [28장]({{< relref "/engineering/sre/sre-book/28-accelerating-sre-on-call/index.md" >}}) |
| 6. Organizational Structures for SRE | [04]({{< relref "/engineering/sre/sre-book-2e/04-sre-team-structure/index.md" >}}) | [31장]({{< relref "/engineering/sre/sre-book/31-communication-and-collaboration/index.md" >}}) |
| 7. SRE Engagement Models | [04]({{< relref "/engineering/sre/sre-book-2e/04-sre-team-structure/index.md" >}}) | [32장]({{< relref "/engineering/sre/sre-book/32-evolving-sre-engagement-model/index.md" >}}) |
| 8. Service Level Objectives | [05]({{< relref "/engineering/sre/sre-book-2e/05-user-journey-slo/index.md" >}}) | [4장]({{< relref "/engineering/sre/sre-book/04-service-level-objectives/index.md" >}}) |
| 9. Observability and Monitoring | [05]({{< relref "/engineering/sre/sre-book-2e/05-user-journey-slo/index.md" >}}) | [6장]({{< relref "/engineering/sre/sre-book/06-monitoring-distributed-systems/index.md" >}}), [10장]({{< relref "/engineering/sre/sre-book/10-practical-alerting/index.md" >}}) |
| 10. Incident Management and On-Call | [06]({{< relref "/engineering/sre/sre-book-2e/06-incident-response/index.md" >}}) | [11장]({{< relref "/engineering/sre/sre-book/11-being-on-call/index.md" >}}), [14장]({{< relref "/engineering/sre/sre-book/14-managing-incidents/index.md" >}}) |
| 11. Learning from Incidents | [06]({{< relref "/engineering/sre/sre-book-2e/06-incident-response/index.md" >}}) | [15장]({{< relref "/engineering/sre/sre-book/15-postmortem-culture/index.md" >}}) |
| 12. Safety Engineering for SRE with STPA and CAST | [07]({{< relref "/engineering/sre/sre-book-2e/07-stamp-stpa-cast/index.md" >}}) | — |
| 13. Automation and Tooling | [09]({{< relref "/engineering/sre/sre-book-2e/09-sre-at-tipping-point/index.md" >}}) | [5장]({{< relref "/engineering/sre/sre-book/05-eliminating-toil/index.md" >}}), [7장]({{< relref "/engineering/sre/sre-book/07-automation-at-google/index.md" >}}) |
| 14. Testing | — | [17장]({{< relref "/engineering/sre/sre-book/17-testing-reliability/index.md" >}}) |
| 15. Capacity Planning | — | [18장]({{< relref "/engineering/sre/sre-book/18-software-engineering-in-sre/index.md" >}}) |
| 16. Data Management | — | [26장]({{< relref "/engineering/sre/sre-book/26-data-integrity/index.md" >}}) |
| 17. Designing for Resilience | [03]({{< relref "/engineering/sre/sre-book-2e/03-platform-engineering/index.md" >}}) | [22장]({{< relref "/engineering/sre/sre-book/22-addressing-cascading-failures/index.md" >}}) |
| 18. Platform Engineering in SRE | [03]({{< relref "/engineering/sre/sre-book-2e/03-platform-engineering/index.md" >}}) | [32장]({{< relref "/engineering/sre/sre-book/32-evolving-sre-engagement-model/index.md" >}}) |
| 19. SRE at the Tipping Point | [09]({{< relref "/engineering/sre/sre-book-2e/09-sre-at-tipping-point/index.md" >}}) | — |
| 20. How SRE Supports AI | — | — |
| 21. How AI Supports SRE | [08]({{< relref "/engineering/sre/sre-book-2e/08-ai-for-sre/index.md" >}}) | — |
| 22. SRE in Diverse Environments | [04]({{< relref "/engineering/sre/sre-book-2e/04-sre-team-structure/index.md" >}}) | — |
| 23. Future of SRE | [01]({{< relref "/engineering/sre/sre-book-2e/01-why-second-edition/index.md" >}}), [09]({{< relref "/engineering/sre/sre-book-2e/09-sre-at-tipping-point/index.md" >}}) | — |
