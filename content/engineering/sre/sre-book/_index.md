---
title: "Google SRE Book 요약"
description: "Google의 Site Reliability Engineering(2016) 34개 장과 부록을 장마다 짧은 글 한 편으로 정리했습니다. 오류 예산과 SLO에서 온콜, 과부하, 분산 합의, 팀 운영까지 원리와 사례를 쉽게 풀었습니다."
date: 2026-12-28
weight: 6
comments: false
url: "/sre/sre-book/"
linkTitle: "Google SRE Book 요약"
---

# Google SRE Book 요약

## 이 분류에서 찾기 {#section-navigation}

- [01 소프트웨어 엔지니어가 설계한 운영팀, SRE]({{< relref "/engineering/sre/sre-book/01-introduction/index.md" >}})
- [02 Google의 부하 분산과 남미의 다섯 번째 서버]({{< relref "/engineering/sre/sre-book/02-production-environment/index.md" >}})
- [03 가용성 목표에 9를 하나 더 붙이는 대가]({{< relref "/engineering/sre/sre-book/03-embracing-risk/index.md" >}})
- [04 잘 돌아가는 서비스에도 SLO가 필요한 이유]({{< relref "/engineering/sre/sre-book/04-service-level-objectives/index.md" >}})
- [05 toil을 줄이기 위한 Google SRE의 50% 약속]({{< relref "/engineering/sre/sre-book/05-eliminating-toil/index.md" >}})
- [06 분산 시스템 모니터링에서 사람을 깨울 만한 신호]({{< relref "/engineering/sre/sre-book/06-monitoring-distributed-systems/index.md" >}})
- [07 운영 자동화를 서비스 안으로 옮긴 이유]({{< relref "/engineering/sre/sre-book/07-automation-at-google/index.md" >}})
- [08 어제 배포한 버전을 다시 만드는 릴리스 엔지니어링]({{< relref "/engineering/sre/sre-book/08-release-engineering/index.md" >}})
- [09 변경이 잦은 서비스에 단순성이 필요한 이유]({{< relref "/engineering/sre/sre-book/09-simplicity/index.md" >}})
- [10 오류율 15%에도 울리지 않은 시계열 알림]({{< relref "/engineering/sre/sre-book/10-practical-alerting/index.md" >}})
- [11 온콜의 5분과 장애 한 건의 6시간]({{< relref "/engineering/sre/sre-book/11-being-on-call/index.md" >}})
- [12 트러블슈팅의 실마리가 된 250밀리초]({{< relref "/engineering/sre/sre-book/12-effective-troubleshooting/index.md" >}})
- [13 장애 대응을 운에 맡기지 않는 법]({{< relref "/engineering/sre/sre-book/13-emergency-response/index.md" >}})
- [14 장애 대응 중인 온콜 엔지니어가 제때 퇴근한 이유]({{< relref "/engineering/sre/sre-book/14-managing-incidents/index.md" >}})
- [15 비난 없는 포스트모템에 남겨야 할 판단의 근거]({{< relref "/engineering/sre/sre-book/15-postmortem-culture/index.md" >}})
- [16 온콜 알림을 장애 기록으로 바꾸는 법]({{< relref "/engineering/sre/sre-book/16-tracking-outages/index.md" >}})
- [17 복구 시간 0분을 만드는 신뢰성 테스트]({{< relref "/engineering/sre/sre-book/17-testing-reliability/index.md" >}})
- [18 ‘멍청한 계산기’로 시작한 SRE의 용량 계획 자동화]({{< relref "/engineering/sre/sre-book/18-software-engineering-in-sre/index.md" >}})
- [19 서버 한 대와 DNS 응답 하나로 본 프런트엔드 부하 분산]({{< relref "/engineering/sre/sre-book/19-load-balancing-frontend/index.md" >}})
- [20 고장 난 서버로 요청이 쏠리는 부하 분산의 함정]({{< relref "/engineering/sre/sre-book/20-load-balancing-datacenter/index.md" >}})
- [21 요청을 거절하느라 바쁜 서버의 과부하 제어]({{< relref "/engineering/sre/sre-book/21-handling-overload/index.md" >}})
- [22 기다림과 재시도가 키우는 연쇄 장애]({{< relref "/engineering/sre/sre-book/22-addressing-cascading-failures/index.md" >}})
- [23 분산 합의가 과반수를 기다리는 이유]({{< relref "/engineering/sre/sre-book/23-managing-critical-state/index.md" >}})
- [24 분산 cron이 지난 예약 시각을 기억하는 이유]({{< relref "/engineering/sre/sre-book/24-distributed-periodic-scheduling/index.md" >}})
- [25 배치 주기를 줄여도 빨라지지 않는 데이터 파이프라인]({{< relref "/engineering/sre/sre-book/25-data-processing-pipelines/index.md" >}})
- [26 Google Music의 음원 복구로 본 데이터 무결성]({{< relref "/engineering/sre/sre-book/26-data-integrity/index.md" >}})
- [27 Google의 제품 출시 체크리스트에 남은 질문들]({{< relref "/engineering/sre/sre-book/27-reliable-product-launches/index.md" >}})
- [28 선임도 함께 배우는 SRE 온콜 훈련]({{< relref "/engineering/sre/sre-book/28-accelerating-sre-on-call/index.md" >}})
- [29 온콜과 티켓을 돌아가며 전담하는 이유]({{< relref "/engineering/sre/sre-book/29-dealing-with-interrupts/index.md" >}})
- [30 운영 과부하에 빠진 팀에 SRE 한 명을 보내는 이유]({{< relref "/engineering/sre/sre-book/30-operational-overload/index.md" >}})
- [31 SRE가 설계하는 팀 사이의 API]({{< relref "/engineering/sre/sre-book/31-communication-and-collaboration/index.md" >}})
- [32 SRE가 온콜을 맡지 않고도 신뢰성을 높이는 법]({{< relref "/engineering/sre/sre-book/32-evolving-sre-engagement-model/index.md" >}})
- [33 다른 산업에서 배운 SRE의 장애 대비법]({{< relref "/engineering/sre/sre-book/33-lessons-learned/index.md" >}})
- [34 747 조종석에서 찾은 작은 SRE 팀의 조건]({{< relref "/engineering/sre/sre-book/34-conclusion/index.md" >}})
- [35 연쇄 장애를 끊으려고 두 번 희생한 클러스터]({{< relref "/engineering/sre/sre-book/35-appendices/index.md" >}})

{{< callout type="info" >}}
**출처**

- 원서: [Site Reliability Engineering](https://sre.google/sre-book/table-of-contents/) (Betsy Beyer, Chris Jones, Jennifer Petoff, Niall Richard Murphy 엮음, O'Reilly, 2016)
- Google이 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)으로 웹에 공개한 책입니다. 여기 실은 글은 번역이 아니라 읽고 재구성한 요약이며, 도식도 원서의 그림을 옮기지 않고 새로 그렸습니다.
{{< /callout >}}

장마다 짧은 글 한 편입니다. 서비스를 운영해 본 사람이라면 책을 읽지 않았어도 따라올 수 있게, 원리는 한 단계까지만 들어가고 나머지는 원서의 사례와 숫자로 설명했습니다. 앞에서부터 읽지 않아도 됩니다. 운영 원칙이 궁금하면 3~6장, 장애 대응은 11~15장, 과부하와 부하 분산은 19~22장부터 읽어도 좋습니다.

여기서 다루는 책은 2016년에 나온 1판입니다. Google은 그 뒤 완전히 새로 쓴 2판을 냈고, 2판에서 새로 다루는 주제는 [Google SRE Book 2판]({{< relref "/engineering/sre/sre-book-2e/_index.md" >}})에 따로 정리했습니다. 편집진은 2판을 1판과 함께 읽을 책으로 소개합니다.

1판에 나오는 Borg와 Borgmon 같은 사내 시스템, 조직 구조, 수치는 모두 그 무렵의 Google 이야기입니다. 정확한 내용은 각 글에 적은 원문에서 확인하시기 바랍니다.

## SRE의 출발점과 Google의 운영 환경 {#introduction}

| 글 | 다루는 내용 |
|---|---|
| [01 소프트웨어 엔지니어가 설계한 운영팀, SRE]({{< relref "/engineering/sre/sre-book/01-introduction/index.md" >}}) | Google SRE의 개발 시간을 지키는 원칙과 출시를 위한 오류 예산 |
| [02 Google의 부하 분산과 남미의 다섯 번째 서버]({{< relref "/engineering/sre/sre-book/02-production-environment/index.md" >}}) | 셰익스피어 검색으로 본 Google의 서버 배치와 부하 분산 |

## 위험, 목표, 자동화의 원칙 {#principles}

| 글 | 다루는 내용 |
|---|---|
| [03 가용성 목표에 9를 하나 더 붙이는 대가]({{< relref "/engineering/sre/sre-book/03-embracing-risk/index.md" >}}) | 서비스별 가용성 목표와 오류 예산에 따른 배포 속도 조절 |
| [04 잘 돌아가는 서비스에도 SLO가 필요한 이유]({{< relref "/engineering/sre/sre-book/04-service-level-objectives/index.md" >}}) | 사용자 기대와 운영 우선순위를 맞추는 SLO 설계 |
| [05 toil을 줄이기 위한 Google SRE의 50% 약속]({{< relref "/engineering/sre/sre-book/05-eliminating-toil/index.md" >}}) | toil을 가려내는 기준과 SRE 개인별 엔지니어링 시간 목표 |
| [06 분산 시스템 모니터링에서 사람을 깨울 만한 신호]({{< relref "/engineering/sre/sre-book/06-monitoring-distributed-systems/index.md" >}}) | 모니터링의 네 가지 신호와 온콜을 깨울 조건 |
| [07 운영 자동화를 서비스 안으로 옮긴 이유]({{< relref "/engineering/sre/sre-book/07-automation-at-google/index.md" >}}) | 클러스터 구축과 MySQL 장애 전환으로 본 운영 자동화의 진화 |
| [08 어제 배포한 버전을 다시 만드는 릴리스 엔지니어링]({{< relref "/engineering/sre/sre-book/08-release-engineering/index.md" >}}) | 빌드 ID로 찾는 배포 기록과 버그 수정본을 검증하는 과정 |
| [09 변경이 잦은 서비스에 단순성이 필요한 이유]({{< relref "/engineering/sre/sre-book/09-simplicity/index.md" >}}) | 코드와 API에서 배포까지 이어지는 소프트웨어의 단순성 |

## 알림부터 출시까지의 실무 {#practices}

| 글 | 다루는 내용 |
|---|---|
| [10 오류율 15%에도 울리지 않은 시계열 알림]({{< relref "/engineering/sre/sre-book/10-practical-alerting/index.md" >}}) | 서버별 시계열 집계와 오류율·건수·지속 시간에 따른 온콜 알림 |
| [11 온콜의 5분과 장애 한 건의 6시간]({{< relref "/engineering/sre/sre-book/11-being-on-call/index.md" >}}) | 온콜 응답 기한과 장애 후속 작업을 고려한 근무 기준 |
| [12 트러블슈팅의 실마리가 된 250밀리초]({{< relref "/engineering/sre/sre-book/12-effective-troubleshooting/index.md" >}}) | 조사 중 드러난 이미지 지연에서 원인을 찾는 트러블슈팅 |
| [13 장애 대응을 운에 맡기지 않는 법]({{< relref "/engineering/sre/sre-book/13-emergency-response/index.md" >}}) | Google의 장애 사례로 본 비상 연락과 복구 훈련 |
| [14 장애 대응 중인 온콜 엔지니어가 제때 퇴근한 이유]({{< relref "/engineering/sre/sre-book/14-managing-incidents/index.md" >}}) | 장애 선언부터 복구 작업 조율과 지휘권 인계까지 |
| [15 비난 없는 포스트모템에 남겨야 할 판단의 근거]({{< relref "/engineering/sre/sre-book/15-postmortem-culture/index.md" >}}) | 비난 없이 장애 원인을 찾는 포스트모템 작성과 검토 |
| [16 온콜 알림을 장애 기록으로 바꾸는 법]({{< relref "/engineering/sre/sre-book/16-tracking-outages/index.md" >}}) | 온콜 알림의 중복을 가려내고 반복 장애의 원인을 찾는 법 |
| [17 복구 시간 0분을 만드는 신뢰성 테스트]({{< relref "/engineering/sre/sre-book/17-testing-reliability/index.md" >}}) | 변경 전후의 동작 비교와 실제 요청을 활용한 신뢰성 검증 |
| [18 ‘멍청한 계산기’로 시작한 SRE의 용량 계획 자동화]({{< relref "/engineering/sre/sre-book/18-software-engineering-in-sre/index.md" >}}) | 용량 계획 도구 Auxon으로 본 SRE의 사내 제품 개발 |
| [19 서버 한 대와 DNS 응답 하나로 본 프런트엔드 부하 분산]({{< relref "/engineering/sre/sre-book/19-load-balancing-frontend/index.md" >}}) | 가상 IP 뒤의 TCP 연결 유지와 DNS를 이용한 데이터센터 선택 |
| [20 고장 난 서버로 요청이 쏠리는 부하 분산의 함정]({{< relref "/engineering/sre/sre-book/20-load-balancing-datacenter/index.md" >}}) | 백엔드의 처리 여력과 준비 상태를 반영한 부하 분산 |
| [21 요청을 거절하느라 바쁜 서버의 과부하 제어]({{< relref "/engineering/sre/sre-book/21-handling-overload/index.md" >}}) | 과부하 원인에 따른 클라이언트의 요청 제한과 재시도 기준 |
| [22 기다림과 재시도가 키우는 연쇄 장애]({{< relref "/engineering/sre/sre-book/22-addressing-cascading-failures/index.md" >}}) | 응답 기한과 재시도 제한으로 막는 연쇄 장애와 복구 기준 |
| [23 분산 합의가 과반수를 기다리는 이유]({{< relref "/engineering/sre/sre-book/23-managing-critical-state/index.md" >}}) | 분산 합의의 원리와 과반수를 잃었을 때의 복구 문제 |
| [24 분산 cron이 지난 예약 시각을 기억하는 이유]({{< relref "/engineering/sre/sre-book/24-distributed-periodic-scheduling/index.md" >}}) | 예약 시각으로 회차를 구분하는 분산 cron의 장애 복구 원리 |
| [25 배치 주기를 줄여도 빨라지지 않는 데이터 파이프라인]({{< relref "/engineering/sre/sre-book/25-data-processing-pipelines/index.md" >}}) | 주기적 배치의 한계와 연속 처리에서 결과 중복을 막는 원리 |
| [26 Google Music의 음원 복구로 본 데이터 무결성]({{< relref "/engineering/sre/sre-book/26-data-integrity/index.md" >}}) | 잘못된 삭제를 찾는 데이터 검사와 사용자 관점의 복구 훈련 |
| [27 Google의 제품 출시 체크리스트에 남은 질문들]({{< relref "/engineering/sre/sre-book/27-reliable-product-launches/index.md" >}}) | 출시 위험에 따른 점검 범위와 과부하 대처법 |

## SRE 팀을 키우고 협업하는 방법 {#management}

| 글 | 다루는 내용 |
|---|---|
| [28 선임도 함께 배우는 SRE 온콜 훈련]({{< relref "/engineering/sre/sre-book/28-accelerating-sre-on-call/index.md" >}}) | 신입과 선임이 서로의 판단을 확인하는 SRE 온콜 훈련 |
| [29 온콜과 티켓을 돌아가며 전담하는 이유]({{< relref "/engineering/sre/sre-book/29-dealing-with-interrupts/index.md" >}}) | 업무 전환 비용을 줄이는 온콜과 티켓 교대 방식 |
| [30 운영 과부하에 빠진 팀에 SRE 한 명을 보내는 이유]({{< relref "/engineering/sre/sre-book/30-operational-overload/index.md" >}}) | 운영 과부하에서 벗어나도록 돕는 파견 SRE의 역할 |
| [31 SRE가 설계하는 팀 사이의 API]({{< relref "/engineering/sre/sre-book/31-communication-and-collaboration/index.md" >}}) | SRE 운영 회의와 공동 개발에서 팀 간 약속을 정하는 법 |
| [32 SRE가 온콜을 맡지 않고도 신뢰성을 높이는 법]({{< relref "/engineering/sre/sre-book/32-evolving-sre-engagement-model/index.md" >}}) | 공통 플랫폼과 설계 참여로 넓힌 SRE의 지원 범위 |

## 다른 산업의 교훈과 부록 {#conclusions}

| 글 | 다루는 내용 |
|---|---|
| [33 다른 산업에서 배운 SRE의 장애 대비법]({{< relref "/engineering/sre/sre-book/33-lessons-learned/index.md" >}}) | 아차 사고 조사부터 장애 훈련과 대응 자동화까지 |
| [34 747 조종석에서 찾은 작은 SRE 팀의 조건]({{< relref "/engineering/sre/sre-book/34-conclusion/index.md" >}}) | 조종사와 설계자를 겸하는 SRE 엔지니어의 두 가지 일 |
| [35 연쇄 장애를 끊으려고 두 번 희생한 클러스터]({{< relref "/engineering/sre/sre-book/35-appendices/index.md" >}}) | 연쇄 장애 복구와 과부하 시 일부 요청을 거절하는 기준 |
