---
title: "AMD GPU의 토큰 생성 지연을 줄이는 RCCLX"
description: "AMD GPU에서 토큰 생성을 늦추는 통신 병목을 Meta는 어떻게 줄였을까요? RCCLX는 직접 데이터 접근으로 작은 메시지의 지연을 낮추고, 큰 메시지는 FP8로 압축해 전송량을 줄입니다."
date: 2026-12-02
weight: 3
---

# AMD GPU의 토큰 생성 지연을 줄이는 RCCLX (2026-02)

{{< callout type="info" >}}
**원문 정보**
- 원문: [RCCLX: Innovating GPU Communications on AMD Platforms](https://engineering.fb.com/2026/02/24/data-center-engineering/rrcclx-innovating-gpu-communications-amd-platforms-meta/)
- 매체 · 게시일: Engineering at Meta · 2026-02-24
- 저자: Sudharssun Subramanian, Subodh Iyengar, Cen Zhao, Srinath Bayareddy, James Hongyi Zeng
- 원문 내용을 바탕으로 재구성한 요약입니다.
{{< /callout >}}

모델을 여러 GPU에 나누어도 통신에 걸리는 시간은 남습니다. 개별 계층을 작은 독립 블록으로 쪼개 여러 GPU에서 실행하는 텐서 병렬화에서는 AllReduce 통신이 전체 실행(E2E) 지연의 최대 30%를 차지할 수 있습니다.

Meta는 내부 워크로드에서 개발하고 검증한 RCCL 확장판 RCCLX의 초기 버전을 오픈소스로 공개했습니다. 작은 메시지에서는 다른 GPU의 메모리를 직접 읽어 통신 지연을 낮추고, 큰 메시지에서는 데이터 정밀도를 낮춰 전송량을 줄였습니다. 메시지 크기에 따라 통신 부담을 줄이는 방법도 달라집니다.

## GPU 메모리를 직접 읽는 DDA {#direct-data-access}

추론 단계마다 성능을 제한하는 자원이 다릅니다. prefill은 수천 토큰에 이를 수 있는 입력 프롬프트를 처리하면서 각 트랜스포머 계층의 키·값(KV) 캐시를 만듭니다. 어텐션 연산량이 시퀀스 길이의 제곱에 비례하므로 GPU의 연산 성능에 제약을 받는 단계입니다.

토큰을 하나씩 생성하는 decoding에서는 메모리가 제약입니다. KV 캐시를 사용하고 점진적으로 갱신하는 동안, 모델 가중치와 KV 캐시가 메모리 대부분을 차지하고 메모리를 읽는 I/O 시간이 어텐션 시간을 지배합니다.

Meta가 AllReduce 병목에 대응해 개발한 직접 데이터 접근(DDA)은 노드 내부 집합 통신을 위한 알고리즘입니다. 그중 DDA flat은 데이터 교환량을 늘려 작은 메시지의 지연을 줄입니다. 각 rank가 다른 rank의 메모리를 직접 읽고 로컬에서 reduce 연산을 수행하면 지연 복잡도는 O(N)에서 O(1)로 낮아지지만, 데이터 교환량은 O(n)에서 O(n²)으로 늘어납니다.

조금 더 큰 메시지를 겨냥한 DDA tree는 데이터 이동량을 ring 알고리즘과 같게 유지합니다. AllReduce를 reduce-scatter와 all-gather로 나누고 각 단계에서 직접 데이터 접근을 사용해 지연을 상수 수준으로 줄이는 방식입니다.

{{< lane src="_lane/1-1-메시지가-커질수록-줄어드는-DDA-이득.json" />}}

AMD MI300X에서 DDA는 RCCL 기준 대비 decoding의 작은 메시지에서 10~50%, prefill에서 10~30%의 성능 향상을 보였습니다. 이 개선으로 토큰 생성 간 시간인 TTIT는 약 10% 줄었습니다.

{{< lane src="_lane/1-2-DDA의-전체-워크로드-가속.json" />}}

## 큰 메시지를 FP8로 압축하는 집합 통신 {#low-precision-collectives}

16MB 이상의 큰 메시지를 겨냥한 기능은 저정밀도 집합 통신입니다. AMD Instinct MI300·MI350의 AI 학습과 추론에 맞춰 최적화했으며, AllReduce, AllGather, AlltoAll, ReduceScatter를 지원합니다. FP32·BF16 데이터를 FP8로 양자화해 최대 4:1로 압축하므로 통신 오버헤드를 줄이고 큰 메시지에서 확장성과 자원 활용도를 높입니다.

전송에는 병렬 P2P mesh를 사용해 AMD Infinity Fabric의 높은 대역폭과 낮은 지연을 활용합니다. 데이터는 압축해 보내되 연산 단계는 FP32로 수행합니다. 수치 안정성을 유지하기 위한 선택입니다.

연산 정밀도를 유지해도 양자화 손실은 남습니다. 손실은 주로 집합 통신마다 자료형별로 통상 한두 번 수행하는 양자화 횟수와, 데이터가 FP8 범위 안에서 충분히 표현되는지에 따라 달라집니다.

이 기능은 RCCLX에 통합되어 있으며 환경 변수 `RCCL_LOW_PRECISION_ENABLE=1`로 활성화할 수 있습니다. 사용자는 성능 이득이 있는 E2E 시나리오에서 선택적으로 적용할 수 있고, 현재 튜닝 범위는 단일 노드 배포입니다.

## Meta 워크로드에서 확인한 압축의 효과 {#low-precision-results}

정밀도를 낮추면 수치 정확도에도 영향이 생길 수 있습니다. Meta는 이를 내부 워크로드에서 시험했고, 허용 가능한 정확도를 얻었다고 밝혔습니다. 내부 실험에서는 FP32의 큰 폭의 속도 향상과 BF16의 성능 개선도 확인했습니다.

저정밀도 집합 통신을 선택적으로 켠 E2E 추론 평가에서는 지연 시간이 약 9~10% 감소하고 처리량은 약 7% 증가했습니다. GSM8K 평가 결과의 차이는 약 0.3%였습니다. 이 차이가 증가인지 감소인지는 제시하지 않았으며, 정확도가 허용 가능하다는 판단 역시 Meta가 시험한 워크로드를 대상으로 합니다.

집합 통신 자체의 처리량 그래프는 이 E2E 평가와 측정 범위가 다릅니다. 원문에 실린 MI300의 FP32 저정밀도 AllReduce·AllGather·AllToAll·ReduceScatter 가속 그래프는 각 집합 통신의 성능을 보여 줍니다. 그래프 처리량을 측정한 도구는 `param-bench rccl-tests`이며, MI300에는 ROCm 6.4로 빌드한 RCCLX를, MI350에는 ROCm 7.0으로 빌드한 RCCLX를 사용했습니다.

{{< lane src="_lane/3-1-리덕션의-기준-자료형별-성능-향상.json" />}}

각 시험은 워밍업 10회 뒤 측정 100회를 진행했습니다. 보고한 처리량은 이 측정 구간의 평균입니다.

{{< lane src="_lane/3-2-수집과-교환의-비슷한-기준별-향상.json" />}}

## 플랫폼을 옮겨도 같은 API를 쓰는 Torchcomms {#torchcomms-and-scope}

AI 모델의 통신 패턴과 하드웨어 성능은 계속 달라집니다. Meta는 AMD 플랫폼에서도 집합 통신과 전송 방식, 새로운 기능을 빠르게 개선하려고 RCCLX를 개발했습니다. 새로운 통신 기능을 쓰면서도 애플리케이션이 익숙한 API를 유지하게 하는 접점은 Torchcomms입니다.

RCCLX는 Torchcomms API의 사용자 정의 백엔드로 통합되어 있습니다. Torchcomms가 여러 플랫폼에 단일 통신 API를 제공하므로, 사용자는 API를 바꾸지 않고 애플리케이션을 AMD나 다른 플랫폼으로 옮길 수 있습니다. NVIDIA용 NCCLX 백엔드와 기능을 동등하게 맞추는 것은 Meta가 밝힌 목표입니다.

Meta는 앞서 NVIDIA 플랫폼에서 개발해 공개한 전송 라이브러리 CTran도 AMD에 통합했습니다. 이 작업으로 GPU 상주 집합 통신인 AllToAllvDynamic을 사용할 수 있게 됐습니다. CTran의 새로운 기능을 사용하더라도 플랫폼을 옮기기 위해 통신 API를 바꿀 필요는 없습니다.

공개된 RCCLX에 모든 CTran 기능이 포함된 것은 아닙니다. 나머지 기능은 글이 공개된 시점부터 수개월 안에 제공하는 것을 목표로 삼았습니다.

{{% details title="성능 수치와 적용 조건" closed="true" %}}
| 항목 | 값 |
|---|---|
| AllReduce의 추론 지연 기여 | E2E 지연 시간의 최대 30% |
| DDA flat 지연 복잡도 | O(N) → O(1) |
| DDA flat 데이터 교환량 | O(n) → O(n²) |
| DDA tree 데이터 이동량 | ring 알고리즘과 동일 |
| MI300X DDA 성능 향상 | RCCL 대비 decoding 10~50%, prefill 10~30% |
| DDA 적용에 따른 TTIT | 약 10% 감소 |
| 저정밀도 집합 통신 대상 | AMD Instinct MI300·MI350, 큰 메시지 ≥16MB |
| 자료형과 압축 | FP32·BF16 지원, FP8 양자화로 최대 4:1 압축 |
| 연산 정밀도와 양자화 | 연산 FP32, 집합 통신마다 자료형별 통상 1~2회 양자화 |
| 현재 튜닝 범위와 활성화 | 단일 노드, `RCCL_LOW_PRECISION_ENABLE=1` |
| 저정밀도 E2E 추론 평가 | GSM8K 차이 약 0.3%, 지연 약 9~10% 감소, 처리량 약 7% 증가 |
| 그래프 처리량 측정 도구 | `param-bench rccl-tests` |
| 측정에 사용한 RCCLX 빌드 | MI300은 ROCm 6.4, MI350은 ROCm 7.0 |
| 처리량 측정 반복 | 워밍업 10회, 측정 100회, 측정 구간 평균 보고 |
{{% /details %}}
