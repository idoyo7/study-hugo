---
title: "Meta"
description: "Engineering at Meta 블로그 1150편 가운데 2022년 이후 인프라 글 62편을 스토리지·AI 클러스터·네트워크·컴퓨트·신뢰성·사내 AI 에이전트로 나눠 모았습니다. 글마다 원문을 읽고 한국어로 요약했습니다."
date: 2026-12-02
weight: 55
comments: false
---

# Meta

## 이 분류에서 찾기 {#section-navigation}

- [스토리지·데이터베이스]({{< relref "/external/meta/database/_index.md" >}})
- [AI 클러스터·하드웨어]({{< relref "/external/meta/ai-infra/_index.md" >}})
- [네트워크·시간 동기화]({{< relref "/external/meta/network/_index.md" >}})
- [컴퓨트·용량·런타임]({{< relref "/external/meta/compute/_index.md" >}})
- [신뢰성·관측성]({{< relref "/external/meta/reliability/_index.md" >}})
- [사내 AI 에이전트]({{< relref "/external/meta/genai/_index.md" >}})

{{< callout type="info" >}}
**출처**

Engineering at Meta(engineering.fb.com, 영어 글)에 2026-12-02 기준 올라온 글은 1150편입니다. 이 가운데 2022년 이후 글에서 Meta가 자기 인프라를 어떻게 만들고 운영했는지 다룬 엔지니어링 글을 골라 요약했습니다.

광고·추천 모델링과 ML 학습·서빙 플랫폼, 보안·프라이버시, 모바일·웹·영상 코덱·VR, 개발 도구·언어, 문화·지속가능성·해저 케이블·행사 요약 글은 제외했습니다. Meta는 Kubernetes 대신 자체 클러스터 관리자 Twine을 쓰는데, 이를 다룬 글은 2019~2020년에 나와 이번 범위에 들지 않았습니다.
{{< /callout >}}

원문이 아니라 읽고 재구성한 요약이므로 정확한 내용은 각 문서의 원문 링크에서 확인하시기 바랍니다.

Meta의 스토리지 계층을 Tectonic·Tectonic-Shift 논문과 QLC 제안까지 이어서 본 글은 [블록 스토리지 부록 D]({{< relref "/data/block-storage/a4-meta-storage-flow/index.md" >}})에 있습니다.
