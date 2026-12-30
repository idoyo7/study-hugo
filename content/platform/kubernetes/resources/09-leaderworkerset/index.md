---
title: "LeaderWorkerSet — 다중 노드 LLM 서빙의 도입 기준과 배포 방식"
linkTitle: "LeaderWorkerSet"
description: "모델 가중치와 요청 처리에 필요한 KV 캐시가 노드 한 대에 들어가면 노드마다 사본을 하나씩 띄운다. 한 사본이 여러 노드에 걸치면 LeaderWorkerSet으로 Pod를 묶어 복제하고 복구한다."
date: 2026-12-30
lastmod: 2026-12-30
weight: 9
comments: false
url: "/k8s-features/09-leaderworkerset/"
---

# LeaderWorkerSet — 다중 노드 LLM 서빙의 도입 기준과 배포 방식

> LeaderWorkerSet v1.1.0(2026-12-04) 기준입니다. 2026-12-30에 문서를 확인했으며 직접 실험한 결과는 없습니다.

대규모 언어 모델(LLM)을 노드 한 대에서 Pod 하나로 서빙할 수 있다면 **Deployment로 충분합니다.** 처리량을 늘릴 때는 노드마다 모델 사본을 하나씩 띄웁니다.

한 대에 들어가는지 판단하려면 가중치를 올린 뒤 GPU 메모리가 얼마나 남는지 봐야 합니다. 다음 토큰을 만들 때 재사용할 키(Key)와 값(Value)을 저장하는 **KV 캐시**에도 공간이 필요합니다. 필요한 용량은 문맥 길이와 동시 요청 수에 따라 달라집니다.

한 사본을 여러 노드에 나눠 올리면 Pod 하나를 추가해도 독립적으로 요청을 처리할 사본은 늘지 않습니다. **LeaderWorkerSet(LWS)**은 한 사본을 실행하는 Pod 그룹을 복제 단위로 삼는 Kubernetes API입니다.

## 노드 한 대와 두 대의 추론 성능

한 사본을 여러 노드에 나눌 때는 노드 안에서 **텐서 병렬**로 한 층의 연산을 여러 GPU에 분배합니다. 노드 사이에는 모델의 층을 나눠 맡고 앞 단계의 결과를 다음 단계로 넘기는 **파이프라인 병렬**을 우선 고려합니다.

AWS는 H200 GPU 8개를 갖춘 `p5en.48xlarge`에서 vLLM의 모델 분할 방식을 비교했습니다. LWS 도입에 따른 성능 차이를 측정한 실험은 아닙니다.

아래 도표는 동시 요청 32개일 때의 초당 출력 토큰 수로, vLLM 버전과 입출력 길이가 달라 같은 모델의 막대끼리만 비교할 수 있습니다.

{{< lane src="_lane/0-노드-수와-출력.json" />}}

DeepSeek-V3는 가중치 688GB와 약 60만 토큰 분량의 KV 캐시가 한 대에 들어갔습니다. GPU를 절반만 쓰고도 두 대에서 가장 처리량이 높았던 파이프라인 구성의 98%를 냈습니다.

다만 엔드포인트 하나의 처리량이 중요하다면 긴 입력이 얼마나 자주 겹치는지도 봐야 합니다. 8,192토큰이나 30,000토큰짜리 입력이 4개 이상 겹치거나, vLLM 0.32에서 2,048토큰짜리 입력이 32개 이상 겹친 별도 측정에서는 두 대의 파이프라인 구성이 한 대의 1.15~1.55배를 처리했습니다. GPU당 출력은 여전히 한 대가 높았습니다.

Kimi K2는 가중치 1,029GB를 올리고 나면 KV 캐시에 12,640토큰만 들어갔습니다. 동시 요청 32개에서는 캐시 공간을 기다리는 요청이 생겼습니다. 파이프라인 병렬로 두 대를 쓰자 **초당 출력은 587토큰에서 1,693토큰으로 2.9배가 됐지만 토큰당 시간의 중앙값은 16.4ms에서 17.5ms로 길어졌습니다.** 동시 요청이 1개나 8개일 때도 토큰당 시간은 한 대에서 2~5% 짧았습니다.

## 노드 배치와 GPU 종류

한 그룹에는 leader Pod가 하나 있고 나머지는 worker입니다. LWS의 공식 vLLM 예제처럼 leader와 worker 하나가 GPU를 8개씩 요청하면 GPU 8개짜리 노드 두 대에 나뉘어 실행됩니다.

각 Pod를 실행할 노드는 Kubernetes 스케줄러가 고릅니다. LWS가 Pod를 고르게 분산하거나 여유 GPU를 찾아 옮기지는 않습니다.

| 원하는 배치 | 설정과 제약 |
|---|---|
| CPU 노드에 leader, GPU 노드에 worker 배치 | `leaderTemplate`과 `workerTemplate`에 서로 다른 `nodeSelector` 지정 |
| H200과 H100으로 같은 모델 서빙 | worker마다 템플릿을 다르게 줄 수 없고 모든 그룹이 같은 템플릿을 사용. GPU 종류별 배치와 실행 설정을 보장하려면 LWS를 따로 만들고 요청 분산 |
| arm64와 x86 구분 | `kubernetes.io/arch` 라벨로 선택. 해당 아키텍처를 지원하는 이미지 필요 |
| 노드 종류 자동 선택 | Kueue가 `ResourceFlavor`로 온디맨드와 스팟, 아키텍처, GPU 모델을 구분하고 배정한 종류의 `nodeSelector` 추가 |

### 노드 간 통신과 배치 거리

텐서 병렬이 노드를 넘으면 모델의 층마다 GPU들이 결과를 합칠 때 네트워크 지연이 쌓입니다. AWS의 Kimi K2 측정에서 두 노드에 걸친 텐서 병렬보다 노드 사이에 파이프라인 병렬을 쓴 구성이 동시 요청 1개, 8개, 32개에서 각각 1.6배, 1.5배, 1.4배의 출력을 냈습니다.

노드 사이에는 EFA 같은 고속 네트워크를 씁니다. AWS가 텐서 병렬로 두 노드를 연결했을 때 서로 다른 네트워크 노드 아래에 둔 쌍은 동시 요청 1개와 8개에서 토큰당 시간이 4~5% 더 길었습니다. 가까운 쌍과 먼 쌍을 하나씩만 비교한 수치입니다.

그룹마다 랙이나 노드 풀을 하나씩 배정하려면 v1.1.0에 추가된 `spec.placementPolicy`의 `ExclusiveTopology`를 씁니다. Kueue의 토폴로지 인식 스케줄링(TAS)은 그룹 안의 Pod를 같은 랙에 모으면서 다른 그룹과 랙을 함께 쓰게 할 수 있습니다. 여러 그룹이 모두 같은 랙에 들어간다고 보장하지는 않습니다.

### 그룹 전체의 GPU 확보

기본 스케줄링에서는 먼저 뜬 Pod가 GPU를 점유한 채 나머지 Pod의 배치를 기다릴 수 있습니다. **gang 스케줄링**은 그룹 전체가 들어갈 자리가 있어야 배치를 허용합니다.

LWS의 Kubernetes 네이티브 gang 스케줄링은 Kubernetes 1.37이 필요한 알파 기능입니다. **그룹 단위 `ExclusiveTopology`와 함께 쓸 수 없습니다.** Volcano와 연동하는 방법도 있습니다. 스케줄러별 선택 기준은 [노드 간 스케줄링 글]({{< relref "/platform/kubernetes/gpu/05-scheduling-volcano-kai-slurm/index.md" >}})에서 다룹니다.

## 그룹 사이의 요청 분산

공식 vLLM 예제에서는 leader만 API 서버를 엽니다. 일반 Service도 LWS 이름과 `role: leader` 라벨로 이 모델의 leader만 골라 요청을 분산할 수 있습니다. 다만 Service는 요청보다 TCP 연결 단위로 목적지를 정합니다. 그룹별 대기열과 KV 캐시 상태도 모르므로 긴 요청이 한 그룹에 몰릴 수 있습니다.

Gateway API Inference Extension의 `InferencePool`에는 요청을 받을 Pod의 라벨 선택자와 엔드포인트 선택기(EPP)를 지정합니다. 이 예제라면 풀에도 leader만 넣습니다. 게이트웨이가 요청마다 목적지를 물으면 llm-d의 EPP는 KV 캐시 위치, 현재 부하, 우선순위를 살펴 주소를 골라 줍니다.

InferencePool은 GPU 종류와 설정이 같은 Pod를 한 풀로 묶는 구성을 전제합니다. H200과 H100을 함께 쓴다면 GPU별로 풀을 만듭니다. 아래 그림에서는 게이트웨이가 풀을 고르는 단계와 풀 안에서 그룹을 고르는 단계가 나뉩니다.

{{< flow src="_flow/4-요청을-나누는-경로.json" />}}

풀 사이의 비율은 `HTTPRoute`의 가중치로 정합니다. EPP는 자기 풀 안에서만 그룹을 비교합니다. llm-d의 지연 시간 예측 기능도 풀 안의 GPU와 설정이 같아야 쓸 수 있습니다.

## 여러 클러스터의 배포와 요청 분산

LWS는 클러스터 하나 안에서 동작합니다. 한 그룹을 두 클러스터에 걸쳐 띄울 수는 없습니다.

여러 클러스터 중 한 곳을 골라 배포할 때는 Kueue의 베타 기능인 MultiKueue를 씁니다. 기본 방식에서는 모든 작업 클러스터가 동시에 경쟁합니다. 사내 클러스터를 먼저 쓰려면 `Incremental` 방식을 고르고 클러스터를 우선순위대로 적은 뒤 `stepSize`를 1로 둡니다. 5분 안에 승인되지 않으면 다음 클러스터가 후보에 추가됩니다.

아래 예에서는 그룹 0의 `Workload`를 어느 작업 클러스터가 승인하느냐에 따라 그룹 1의 목적지까지 정해집니다.

{{< flow src="_flow/5-여러-클러스터의-배치.json" />}}

LWS는 `managedBy`를 지원하지 않아 관리 클러스터에 표시되는 상태가 실제와 다를 수 있습니다. 실행 상태는 작업 클러스터에서 확인합니다.

여러 클러스터에서 동시에 서빙하려면 Argo CD 등으로 클러스터마다 LWS를 배포하고 DNS나 글로벌 로드밸런서로 요청을 나눕니다. Gateway API Inference Extension에서 다른 클러스터의 풀을 가져오는 `InferencePoolImport`는 알파 단계입니다.

## 입력 처리와 토큰 생성의 분리

프롬프트 전체를 한꺼번에 처리하는 **prefill** 단계에서는 연산이 병목입니다. **decode** 단계는 KV 캐시를 읽으며 토큰을 하나씩 생성하므로 메모리 대역폭이 병목입니다.

긴 입력이 몰려도 토큰 생성 간격을 일정하게 유지하려면 두 단계를 분리할 수 있습니다. AWS가 같은 노드 두 대로 DeepSeek-V3에 10만 토큰짜리 프롬프트 8개를 동시에 보낸 결과입니다.

| 구성 | 첫 토큰까지 걸린 시간의 중앙값 | 토큰당 시간의 중앙값 |
|---|---|---|
| 노드마다 사본 하나 | 23.1초 | 68.5ms |
| prefill 한 대, decode 한 대 | 67.6초 | 13.3ms |

단계를 분리하면 토큰 생성 간격은 짧아졌지만 입력이 한 노드에 몰려 첫 토큰은 늦게 나왔습니다. AWS가 비교한 거의 모든 조건에서 전체 출력은 사본 두 개가 더 높았습니다.

두 단계를 같은 그룹에서 실행하면 LWS 하나로 충분합니다. 역할마다 GPU 종류와 그룹 크기를 달리하고 따로 확장하려면 `DisaggregatedSet`을 씁니다.

그림에서 두 역할 사이에 KV 캐시를 전달하는 일은 vLLM 같은 추론 엔진이 맡습니다.

{{< flow src="_flow/3-prefill과-decode의-분리.json" />}}

`DisaggregatedSet`은 업데이트 중에도 역할별 처리 용량의 비율을 맞춥니다. 다만 필수 역할에 그룹이 하나뿐이면 기본값 `maxUnavailable: 1`에서 해당 역할이 멈춰 서비스가 끊길 수 있습니다.

## StatefulSet 구성과 vLLM 실행 설정

LWS는 클러스터에 별도로 설치합니다. KServe, llm-d, NVIDIA Dynamo를 쓰고 있다면 해당 플랫폼이 LWS를 대신 생성하는지 먼저 확인합니다. LWS와 Service, 스토리지를 사내 API 하나로 묶을 때는 [kro]({{< relref "/platform/kubernetes/resources/08-kro/index.md" >}})를 함께 쓸 수 있습니다.

`spec.replicas`는 그룹 수, `spec.leaderWorkerTemplate.size`는 leader를 포함한 그룹당 Pod 수입니다. 기본 `Ordinal` 모드에서는 StatefulSet이 그룹과 worker에 순번을 부여합니다.

그림에서 `lws-0-1`의 끝 두 숫자는 차례로 그룹 번호와 그룹 안의 worker 순번입니다.

{{< flow src="_flow/1-두-층의-statefulset.json" />}}

LWS는 그룹 크기(`LWS_GROUP_SIZE`), leader를 0으로 시작하는 순번(`LWS_WORKER_INDEX`), 헤드리스 Service로 찾을 수 있는 leader의 DNS 주소(`LWS_LEADER_ADDRESS`)를 각 Pod에 환경 변수로 제공합니다.

아래는 Llama 3.1 405B를 그룹당 GPU 16개로 실행하는 공식 vLLM 예제의 일부입니다. 실제 배포에는 Hugging Face 토큰, 공유 메모리, 임시 스토리지, leader의 `readinessProbe` 설정도 필요합니다.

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

## 장애 복구 범위와 서비스 중단 시간

모델을 나눠 맡은 프로세스 사이의 집합 통신이 끊기면 실패한 Pod만 다시 띄워서는 통신을 이어 갈 수 없습니다. 기본 정책 `RecreateGroupOnPodRestart`는 그룹의 모든 프로세스가 통신을 새로 시작하도록 합니다.

아래 순서도에서 새 leader가 뜨기 전까지는 이전 그룹의 Pod가 모두 사라지기를 기다리는 구간이 있습니다.

{{< seq src="_seq/2-worker-하나가-죽었을-때.json" />}}

복구 중인 그룹은 요청을 처리할 수 없습니다. **그룹이 하나뿐이면 모델을 다시 읽고 모든 Pod가 준비될 때까지 서비스가 멈춥니다.**

| 조건 | 정책과 동작 |
|---|---|
| 이미지가 크거나 기동이 오래 걸림 | `RecreateGroupAfterStart`는 초기 기동 중 `Pending`인 Pod가 있으면 그룹 재생성을 미룸 |
| 각 Pod가 스스로 재연결 가능 | `None`으로 실패한 Pod만 복구 |
| 그룹 재생성이 반복됨 | `restartBackoff`로 간격을 늘리고 `maxGroupRestarts`로 횟수를 제한. 기본은 무제한이며 상한을 소진한 그룹은 leader에 복구 어노테이션을 붙여야 재개 |
| 축소나 업데이트 중 종료가 느림 | `podTerminationPolicy: Parallel`로 leader와 worker를 동시 종료. 종료 중인 worker가 leader에 의존하면 사용 불가 |

## 롤링 업데이트와 자동 확장

LWS는 leader와 모든 worker가 `Ready`여야 그룹 하나가 준비됐다고 판단합니다. `maxUnavailable`은 업데이트 중 사용할 수 없는 그룹 수의 상한이고, `maxSurge`는 목표보다 더 띄울 수 있는 그룹 수의 상한입니다.

기본값은 각각 `1`과 `0`이어서 기존 그룹 하나를 먼저 내립니다. 앞의 vLLM 예제 원본은 둘 다 `1`입니다. `maxUnavailable: 0`, `maxSurge: 1`로 새 그룹을 먼저 준비하려면 **GPU 8개짜리 노드 두 대가 더 필요합니다.**

HorizontalPodAutoscaler(HPA)는 그룹 수를 조절하며 LWS에서는 leader Pod만 관측합니다. CPU나 메모리 사용률로 확장하면 worker에만 걸린 부하는 반영되지 않습니다. 그룹 전체의 부하를 봐야 한다면 집계한 지표나 외부 지표를 씁니다.

기본 `Ordinal` 모드는 번호가 가장 큰 그룹부터 줄이므로 장애가 난 그룹을 남겨 두고 정상 그룹을 삭제할 수 있습니다. `groupIdentity: Hash`로 만들면 Deployment가 leader를 관리하며 미배치 그룹이나 준비되지 않은 그룹을 먼저 줄입니다.

`Hash` 모드에서는 그룹을 교체할 때마다 leader의 DNS 주소가 바뀝니다. `volumeClaimTemplates`와 롤아웃 `partition`도 쓸 수 없습니다. 모드를 바꾸려면 LWS를 다시 만들어야 합니다. **Kueue가 관리하는 LWS는 `Ordinal` 모드만 지원합니다.** Kueue의 노드 선택, TAS, MultiKueue를 쓴다면 `Hash`를 고를 수 없습니다.

{{< details title="근거와 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| 지원 버전 | v1.1.0은 Kubernetes 1.34 이상 필요. 1.34~1.37에서 시험 |
| 예제의 GPU 수 | 텐서 병렬 8 × 파이프라인 병렬 2로 그룹당 GPU 16개. 그룹 두 개면 32개 |
| AWS 처리량 비교 | 2026-12-17 AWS 블로그. p5en.48xlarge(H200 8개). DeepSeek-V3는 vLLM 0.10.1.1, 입력 2,048·출력 256토큰, Slurm 클러스터. Kimi K2는 FP8, 최대 문맥 8,192토큰, vLLM 0.32, 입력 1,024·출력 128토큰, EKS에서 StatefulSet으로 배포. LWS 자체의 성능 측정이 아님 |
| AWS 배치 거리 비교 | Kimi K2 FP8, vLLM 0.20.1, 두 노드에 걸친 텐서 병렬 16. 가까운 쌍과 먼 쌍을 하나씩 두 차례 측정 |
| AWS prefill·decode 분리 비교 | DeepSeek-V3, 노드마다 텐서 병렬 8, NIXL 1.1.0, 출력 256토큰. 두 차례 교대 측정의 평균 |
| 함께 쓰는 도구의 버전 | Kueue v0.21.2, Gateway API Inference Extension v1.6.2, llm-d v1.1.0 문서 기준 |
| 종료 시간 | 축소, 롤링 업데이트, leader 직접 삭제에서 기본 `Sequential`은 leader가 끝난 뒤 worker를 정리해 최대 종료 유예 시간의 두 배 소요. 재시작 정책에 따른 재생성은 기본값에서도 함께 종료(KEP-956과 v1.1.0 코드 기준). `podTerminationPolicy`는 생성 후 변경 불가 |
| 네이티브 gang 스케줄링 | Kubernetes 컨트롤 플레인의 `GenericWorkload` 게이트와 `scheduling.k8s.io/v1beta1` API, LWS의 `WorkloadAwareScheduling` 게이트와 `schedulerProvider: kubernetes` 설정 필요. LWS 생성 시 `spec.scheduling: {}`로 그룹별 적용. 생성 후 추가·제거 불가 |
| 독점 배치 | 기존 `exclusive-topology` 어노테이션은 아직 동작하지만 지원 중단 예정 |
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
- [AWS, 대형 모델을 GPU 노드에 나누는 기준(추론)](https://aws.amazon.com/blogs/machine-learning/where-to-split-large-models-across-gpu-nodes-part-2-inference/)
- [Kueue, 멀티 클러스터에서 LeaderWorkerSet 실행](https://kueue.sigs.k8s.io/docs/tasks/run/multikueue/leaderworkerset/)
- [Kueue, LeaderWorkerSet 실행과 제약](https://kueue.sigs.k8s.io/docs/tasks/run/leaderworkerset/)
- [Kueue ResourceFlavor](https://kueue.sigs.k8s.io/docs/concepts/resource_flavor/)
- [InferencePoolImport](https://gateway-api-inference-extension.sigs.k8s.io/api-types/inferencepoolimport/)
- [llm-d Router](https://github.com/llm-d/llm-d/blob/v1.1.0/docs/architecture/router/README.md)
- [LWS 도입 사례와 연동 프로젝트](https://lws.sigs.k8s.io/docs/adoption/)
