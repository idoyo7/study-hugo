---
title: "LeaderWorkerSet — 다중 노드 LLM 서빙을 위한 그룹 단위 배포"
linkTitle: "LeaderWorkerSet"
description: "LeaderWorkerSet은 모델 사본 하나를 실행하는 여러 Pod를 한 그룹으로 복제한다. 기본 정책에서는 컨테이너 하나만 재시작해도 해당 그룹 전체를 다시 만든다."
date: 2026-12-30
lastmod: 2026-12-30
weight: 9
comments: false
url: "/k8s-features/09-leaderworkerset/"
---

# LeaderWorkerSet — 다중 노드 LLM 서빙을 위한 그룹 단위 배포

> 기준 버전은 LeaderWorkerSet v1.1.0(2026-12-04), 문서 확인일은 2026-12-30입니다. 직접 실험한 결과는 없습니다.

대규모 언어 모델(LLM)이 GPU 서버 한 대에 들어가고 Pod 하나가 요청을 끝까지 처리한다면 Deployment로 충분합니다. 모델을 여러 노드에 나눠 올리면 요청 하나에도 여러 Pod가 필요합니다. 이때 Pod 하나를 더 띄워도 독립적으로 요청을 처리할 모델 사본은 늘지 않습니다.

Deployment와 StatefulSet의 복제 단위는 Pod입니다. StatefulSet으로 Pod마다 이름과 순번을 고정해도 모델 사본별로 어떤 Pod를 함께 늘리고 장애가 나면 어디까지 다시 띄울지는 따로 제어해야 합니다.

LeaderWorkerSet(LWS)은 **모델 사본 하나를 실행하는 Pod 그룹**을 복제 단위로 삼는 Kubernetes API입니다. 클러스터에 별도로 설치해야 합니다.

## Pod 그룹을 구성하는 StatefulSet

LWS의 `spec.replicas`는 그룹 수입니다. `spec.leaderWorkerTemplate.size`는 그룹당 Pod 수로, 그룹마다 leader가 하나 있고 나머지는 worker입니다.

기본 `Ordinal` 모드에서 그룹 번호와 worker 순번이 Pod 이름에 어떻게 붙는지 아래 그림에서 볼 수 있습니다.

{{< flow src="_flow/1-두-층의-statefulset.json" />}}

분산 추론 프로세스는 서로 연결할 때 그룹 안에서 자신의 순번과 leader의 주소를 알아야 합니다. LWS는 StatefulSet이 부여한 순번과 헤드리스 Service의 DNS 주소를 활용해 각 Pod에 환경 변수를 제공합니다.

| 환경 변수 | 값 |
|---|---|
| `LWS_GROUP_SIZE` | 그룹의 전체 Pod 수 |
| `LWS_WORKER_INDEX` | 그룹 안의 순번. leader는 0 |
| `LWS_LEADER_ADDRESS` | leader의 DNS 주소 |

## vLLM 예제의 모델 분할과 요청 경로

LWS 저장소의 vLLM 예제는 Llama 3.1 405B를 GPU 8개짜리 노드 두 대에 나눠 올립니다. 각 노드에서는 같은 층의 연산을 여러 GPU에 나누는 **텐서 병렬**을 씁니다. 노드끼리는 모델의 층을 나눠 맡고 앞 단계의 결과를 다음 단계로 넘기는 **파이프라인 병렬**을 씁니다.

그룹마다 leader와 worker가 하나씩 있고, API 서버는 leader만 엽니다. Service도 LWS 이름 라벨과 `role: leader` 라벨을 함께 써서 이 모델의 leader만 고릅니다.

아래는 이 예제에서 그룹 구성과 실행 설정을 발췌한 내용입니다. 실제 배포에는 Hugging Face 토큰, 공유 메모리, 임시 스토리지, leader의 `readinessProbe` 설정도 필요합니다.

```yaml
apiVersion: leaderworkerset.x-k8s.io/v1
kind: LeaderWorkerSet
metadata:
  name: vllm
spec:
  replicas: 2            # 그룹 수
  leaderWorkerTemplate:
    size: 2              # 그룹당 Pod 수(leader 포함)
    restartPolicy: RecreateGroupOnPodRestart
    leaderTemplate:
      metadata:
        labels:
          role: leader
      spec:
        containers:
          - name: vllm-leader
            image: vllm/vllm-openai:v0.28.0
            command: ["vllm", "serve", "meta-llama/Llama-3.1-405B-Instruct",
              "--port", "8080",
              "--tensor-parallel-size", "8", "--pipeline-parallel-size", "2",
              "--nnodes", "$(LWS_GROUP_SIZE)",
              "--node-rank", "$(LWS_WORKER_INDEX)",
              "--master-addr", "$(LWS_LEADER_ADDRESS)"]
            resources:
              limits:
                nvidia.com/gpu: "8"
    workerTemplate:
      spec:
        containers:
          - name: vllm-worker
            image: vllm/vllm-openai:v0.28.0
            command: ["vllm", "serve", "meta-llama/Llama-3.1-405B-Instruct",
              "--tensor-parallel-size", "8", "--pipeline-parallel-size", "2",
              "--nnodes", "$(LWS_GROUP_SIZE)",
              "--node-rank", "$(LWS_WORKER_INDEX)",
              "--master-addr", "$(LWS_LEADER_ADDRESS)", "--headless"]
            resources:
              limits:
                nvidia.com/gpu: "8"
```

## worker 장애와 그룹 복구 시간

모델을 나눠 맡은 프로세스들은 계산 중에 서로 결과를 주고받습니다. 이 집합 통신이 끊기면 실패한 Pod만 다시 띄워도 나머지 프로세스와 통신을 이어 갈 수 없습니다. 기본 정책 `RecreateGroupOnPodRestart`는 그룹의 모든 프로세스가 통신을 새로 시작하도록 합니다.

아래 순서도에서 새 leader가 뜨기 전에 이전 그룹의 어떤 Pod가 사라져야 하는지 볼 수 있습니다.

{{< seq src="_seq/2-worker-하나가-죽었을-때.json" />}}

복구 중인 그룹의 처리 용량은 0입니다. 모델이 크면 다시 읽는 시간도 깁니다. **그룹이 하나뿐이면 그동안 서비스가 멈춥니다.**

| 조건 | 정책과 동작 |
|---|---|
| 이미지가 크거나 초기 기동이 오래 걸림 | `RecreateGroupAfterStart`는 초기 기동 중 `Pending`인 Pod가 있으면 그룹 재생성을 미룸 |
| 각 Pod가 스스로 재연결 가능 | `None`은 실패한 Pod만 복구 |
| 그룹 재생성이 반복됨 | `maxGroupRestarts`로 횟수를 제한하고 `restartBackoff`로 간격을 늘림. 횟수 상한의 기본값은 무제한. 상한을 넘은 그룹은 멈춘 채 남고 leader에 복구 어노테이션을 붙여야 다시 생성 |
| 축소나 롤링 업데이트에서 그룹 종료가 느림 | `podTerminationPolicy: Parallel`로 leader와 worker를 동시 종료. 종료 중인 worker가 leader에 의존하면 사용 불가 |

## 롤링 업데이트에 필요한 여유 GPU

LWS는 leader와 모든 worker가 `Ready`여야 그룹 하나가 준비됐다고 판단합니다. 업데이트 중 사용할 수 없는 그룹 수의 상한은 `maxUnavailable`, 목표보다 더 띄울 수 있는 그룹 수의 상한은 `maxSurge`입니다.

기본값은 각각 `1`과 `0`이라 기존 그룹 하나를 먼저 내립니다. 앞의 vLLM 예제 원본은 둘 다 `1`로 지정합니다. `maxUnavailable: 0`, `maxSurge: 1`로 바꿔 새 그룹을 먼저 준비하려면 GPU 8개짜리 노드 두 대가 더 필요합니다.

## 자동 확장과 축소 대상

HorizontalPodAutoscaler(HPA)는 leader Pod의 지표만 읽고 LWS의 그룹 수를 조절합니다. CPU나 메모리 사용률로 확장하면 worker에만 걸린 부하는 반영되지 않습니다.

기본 `Ordinal` 모드에서는 번호가 가장 큰 그룹부터 줄입니다. 장애가 난 그룹을 남겨 두고 정상 그룹을 삭제할 수 있습니다. `groupIdentity: Hash`로 만들면 Deployment가 leader를 관리하며, 배치되지 않았거나 준비되지 않은 그룹부터 줄입니다. 그룹을 교체할 때마다 leader의 DNS 주소가 바뀌며, 모드를 바꾸려면 LWS를 다시 만들어야 합니다. `volumeClaimTemplates`와 롤아웃 `partition`은 `Hash` 모드에서 쓸 수 없습니다.

## GPU 확보와 노드 배치 제약

LWS도 기본적으로는 Pod별로 스케줄링합니다. GPU가 부족하면 먼저 뜬 Pod가 GPU를 점유한 채 나머지를 기다립니다. 그룹 전체를 배치할 자리가 있을 때만 함께 배치를 허용하는 **gang 스케줄링**으로 이를 막을 수 있습니다.

LWS의 Kubernetes 네이티브 gang 스케줄링은 알파 기능으로 Kubernetes 1.37이 필요합니다. Volcano와 연동하는 방법도 있습니다. 스케줄러 선택 기준은 [노드 간 스케줄링 글]({{< relref "/platform/kubernetes/gpu/05-scheduling-volcano-kai-slurm/index.md" >}})에서 확인할 수 있습니다.

그룹마다 별도 랙이나 노드 풀을 배정하려면 v1.1.0에 추가된 `spec.placementPolicy`의 `ExclusiveTopology`를 씁니다. **그룹 단위 독점 배치와 네이티브 gang 스케줄링은 함께 쓸 수 없습니다.** 기존 `exclusive-topology` 어노테이션은 아직 동작하지만 지원 중단 예정입니다.

## 추론 단계별 확장과 DisaggregatedSet

입력 프롬프트를 한꺼번에 처리하는 **prefill** 단계에서는 연산이 병목입니다. 이때 계산한 키와 값(Key, Value)을 다음 토큰 생성에 재사용하도록 저장한 것이 **KV 캐시**입니다. **decode** 단계는 이 캐시를 읽으며 토큰을 하나씩 만들고, 메모리 대역폭이 병목입니다.

두 단계를 같은 그룹에서 실행하면 LWS 하나로 충분합니다. 단계별로 GPU 종류나 그룹 크기를 달리하거나 입력 길이와 생성 길이에 따라 따로 확장하려면 DisaggregatedSet을 씁니다.

아래 그림에서 역할별 그룹을 관리하는 경로와 KV 캐시가 이동하는 경로를 구분해 볼 수 있습니다.

{{< flow src="_flow/3-prefill과-decode의-분리.json" />}}

KV 캐시 전달은 vLLM 같은 추론 엔진이 맡습니다. DisaggregatedSet은 업데이트 중에도 역할별 처리 용량의 비율을 맞춥니다. 다만 필수 역할의 그룹이 하나뿐이면 기본 `maxUnavailable: 1`에서 그 역할의 그룹이 모두 사라져 서비스가 끊길 수 있습니다.

KServe, llm-d, NVIDIA Dynamo도 다중 노드 배포에 LWS를 씁니다. 이미 쓰는 플랫폼이 있다면 LWS를 대신 생성하는지 먼저 확인하는 편이 좋습니다. LWS와 Service, 스토리지를 사내 API 하나로 제공하려면 [kro]({{< relref "/platform/kubernetes/resources/08-kro/index.md" >}})와 함께 쓸 수 있습니다.

{{< details title="근거와 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| 지원 버전 | v1.1.0은 Kubernetes 1.34 이상 필요. 1.34~1.37에서 시험 |
| 예제의 GPU 수 | 텐서 병렬 8 × 파이프라인 병렬 2로 그룹당 GPU 16개. 그룹 두 개면 32개 |
| 종료 시간 | 축소, 롤링 업데이트, leader 직접 삭제에서 기본 `Sequential`은 leader가 끝난 뒤 worker를 정리해 최대 종료 유예 시간의 두 배 소요. 재시작 정책에 따른 재생성은 기본값에서도 함께 종료(KEP-956과 v1.1.0 코드 기준). `podTerminationPolicy`는 생성 후 변경 불가 |
| 네이티브 gang 스케줄링 | Kubernetes 컨트롤 플레인의 `GenericWorkload` 게이트와 `scheduling.k8s.io/v1beta1` API, LWS의 `WorkloadAwareScheduling` 게이트와 `schedulerProvider: kubernetes` 설정 필요. LWS 생성 시 `spec.scheduling: {}`로 그룹별 적용. 생성 후 추가·제거 불가 |
| v1.1.0 설치와 업그레이드 | 메타데이터 보호가 기본으로 켜져 `ValidatingAdmissionPolicy`와 `ValidatingAdmissionPolicyBinding` 생성 권한이 필요 |

{{< /details >}}

## 참고 자료

- [LeaderWorkerSet v1.1.0 릴리스](https://github.com/kubernetes-sigs/lws/releases/tag/v1.1.0)
- [LeaderWorkerSet 개념](https://lws.sigs.k8s.io/docs/concepts/leaderworkerset/)
- [장애 처리와 재시작 정책](https://lws.sigs.k8s.io/docs/concepts/leaderworkerset/failure-handling/)
- [롤아웃 전략](https://lws.sigs.k8s.io/docs/concepts/leaderworkerset/rollout-strategy/)
- [그룹 식별 방식](https://lws.sigs.k8s.io/docs/concepts/leaderworkerset/group-identity/)
- [gang 스케줄링](https://lws.sigs.k8s.io/docs/concepts/leaderworkerset/gang-scheduling/)
- [DisaggregatedSet 개념](https://lws.sigs.k8s.io/docs/concepts/disaggregatedset/)
- [KEP-956 Pod 종료 정책](https://github.com/kubernetes-sigs/lws/tree/v1.1.0/keps/956-pod-termination-policy)
- [vLLM 예제](https://github.com/kubernetes-sigs/lws/blob/v1.1.0/docs/examples/leaderworkerset/basic/vllm.yaml)
- [LWS 도입 사례와 연동 프로젝트](https://lws.sigs.k8s.io/docs/adoption/)
