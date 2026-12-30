---
title: "kro — 여러 Kubernetes 리소스를 하나의 API로 묶는 오퍼레이터"
linkTitle: "kro"
description: "kro는 여러 팀이 같은 리소스 구성을 입력값만 바꿔 배포하고 관리할 때 유용하다. EKS에서는 컨트롤러를 직접 설치하거나 AWS에 운영을 맡길 수 있다."
date: 2026-12-30
lastmod: 2026-12-30
weight: 8
comments: false
url: "/k8s-features/08-kro/"
---

# kro — 여러 Kubernetes 리소스를 하나의 API로 묶는 오퍼레이터

> kro v0.10.0(2026-11-10)과 2026-12-30에 확인한 AWS 문서를 기준으로 합니다. 요금은 2026-12-15 발행 EKS 가격표 기준입니다. 직접 실험한 결과는 없습니다.

kro(Kube Resource Orchestrator)는 여러 Kubernetes 리소스를 하나의 API로 묶고 배포 뒤에도 선언한 상태를 유지하는 오픈소스 오퍼레이터입니다.

kro 공식 예시에서 개발자는 웹 앱과 S3 버킷을 함께 배포할 때 `WebApp`에 이미지와 버킷 이름만 지정합니다.

```yaml
apiVersion: kro.run/v1alpha1
kind: WebApp
metadata:
  name: my-app
spec:
  image: nginx
  bucketName: my-app-assets
```

`WebApp`의 입력 필드와 하위 리소스 템플릿은 플랫폼 팀이 `ResourceGraphDefinition`(RGD)에 정의합니다. kro는 RGD를 검증한 뒤 `WebApp`을 새 리소스 종류로 Kubernetes API 서버에 등록합니다. 위의 `my-app`은 이 API로 만든 개별 리소스, 즉 인스턴스입니다.

아래 그림에서 플랫폼 팀이 정한 공통 구성과 앱별 입력값이 어디서 합쳐지는지 볼 수 있습니다.

{{< flow src="_flow/1-kro가-만드는-api.json" />}}

## Helm·Crossplane과의 차이

Helm으로도 값만 바꿔 같은 구성을 반복해서 설치할 수 있습니다. 차이는 설치 후에 드러납니다. Helm 자체에는 설치한 리소스를 계속 감시하는 컨트롤러가 없습니다. kro는 누군가 `my-app`의 Deployment에서 템플릿에 적힌 필드를 직접 고치면 선언한 값으로 되돌리고, Deployment를 지우면 다시 만듭니다. 템플릿에 없는 필드는 되돌리지 않습니다.

Crossplane도 커스텀 API를 만들 수 있고 클라우드 리소스를 관리하는 프로바이더까지 갖췄습니다. 이미 AWS Controllers for Kubernetes(ACK)로 AWS 리소스를 관리하고 있다면, 이를 Kubernetes 워크로드와 묶는 API만 필요할 때는 kro가 가볍습니다.

여러 팀이 같은 구성을 반복해서 쓰고 한 리소스에서 나온 값을 다른 리소스에 넘겨야 할 때 kro가 유용합니다. 의존 관계나 공통 설정이 없는 단독 리소스에는 매니페스트나 Helm으로 충분합니다. 실행 중에 명령형 로직이 필요할 때도 선언형 도구인 kro는 맞지 않습니다.

여러 노드에서 대규모 언어 모델을 서빙할 때 Pod 묶음을 복제하는 도구는 [LeaderWorkerSet]({{< relref "/platform/kubernetes/resources/09-leaderworkerset/index.md" >}})입니다. LeaderWorkerSet과 Service, 버킷을 하나의 API로 묶는 데는 kro를 쓸 수 있습니다.

## 도입 전에 확인할 운영 위험

| 항목 | 위험과 대응 |
|---|---|
| 직접 설치 시 권한 | Helm 차트의 역할 기반 접근 제어(RBAC) 기본 모드는 `unrestricted`. RGD를 만들 수 있는 사람에게 사실상 클러스터 관리자 권한이 생김. 운영에서는 `aggregation` 모드로 전환하고 인스턴스와 `/status`, 하위 리소스에 필요한 권한을 별도 부여 |
| API 호환성 | API 버전은 `v1alpha1`. 기존 구성과 호환되지 않는 변경 가능성 있음 |
| RGD 갱신 | 검증에서 걸린 RGD는 새 리비전이 만들어지지 않음. 리비전이 만들어진 뒤 컴파일에 실패하면 이전 리비전으로 자동 복귀하지 않으며, 유효한 RGD를 다시 적용할 때까지 인스턴스 갱신 중단 |
| 데이터 보존 | 인스턴스를 지우면 하위 리소스도 삭제. 데이터를 남기는 `kro.run/deletion-policy`는 v0.10.0에서 기본으로 꺼진 알파 기능 |

## EKS 관리형 기능과 직접 설치

EKS Capabilities에서 kro를 켜면 AWS가 컨트롤러 패치와 고가용성을 맡습니다. 특정 버전이나 기능이 필요하다면 관리형에서 지원하는지 먼저 확인합니다. 버전은 `aws eks describe-capability`로 조회할 수 있습니다.

| 항목 | EKS 관리형 | 직접 설치 |
|---|---|---|
| 컨트롤러 실행 위치 | 워커 노드 밖 | 클러스터의 워커 노드 |
| 버전과 기능 플래그 | AWS가 결정 | 직접 선택 |
| 비용(서울) | kro 기능 하나에 시간당 0.006038달러, 인스턴스 하나에 시간당 0.000061달러 | 컨트롤러가 쓰는 노드 자원과 운영 비용 |

관리형 kro 하나로 인스턴스 100개를 한 달(730시간) 관리하면 약 8.9달러입니다. ACK도 관리형으로 쓰면 ACK 기능과 ACK 리소스 요금이 따로 붙습니다.

### 관리형 kro와 ACK의 권한 설정

아래 그림에서 클러스터 안의 `Bucket` 리소스와 실제 S3 버킷을 구분하면 각 컨트롤러에 필요한 권한이 보입니다.

{{< flow src="_flow/3-eks-관리형의-경계.json" />}}

AWS 콘솔이나 AWS CLI, `eksctl`로 kro 기능을 만들 때는 AWS 접근 권한을 관리하는 IAM 역할을 지정합니다. kro는 AWS API를 호출하지 않으므로 이 역할에는 신뢰 정책만 필요합니다. S3 접근 권한은 ACK의 IAM 역할에 줍니다.

기본 정책 `AmazonEKSKROPolicy`는 RGD와 인스턴스, 클러스터 전체의 CRD를 관리하는 권한을 줍니다. Deployment, Service, ACK의 `Bucket` 등을 관리할 권한은 EKS 액세스 항목(access entry) 정책이나 Kubernetes RBAC로 kro에 따로 부여합니다. 이때 클러스터 관리자 정책을 붙이면 RGD를 만들 수 있는 사람이 사실상 같은 권한을 얻으므로 필요한 리소스만 허용합니다.

기능이 `ACTIVE` 상태가 되면 플랫폼 팀이 클러스터에 RGD를 등록합니다. 앱 팀은 RGD가 `Ready=True`가 된 뒤 각자의 네임스페이스에 인스턴스를 만듭니다. 그 전에는 `WebApp`이라는 종류가 API 서버에 없어 적용이 실패할 수 있습니다. Argo CD로 Git의 선언을 동기화할 때도 이 순서를 지켜야 합니다. Argo CD의 기본 추적 방식을 쓴다면 각 하위 리소스 템플릿에 `argocd.argoproj.io/tracking-id` 어노테이션이 필요합니다.

## WebApp의 리소스 생성 순서

공식 예시의 웹 앱은 S3 버킷의 식별자인 Amazon 리소스 이름(ARN)을 `BUCKET_ARN` 환경 변수로 받습니다. 아래 그림에서 ConfigMap과 `Bucket`을 만든 뒤 어떤 이벤트로 배포가 이어지는지 볼 수 있습니다.

{{< seq src="_seq/2-버킷-arn을-기다리는-순서.json" />}}

플랫폼 팀은 생성 순서를 따로 적지 않습니다. 공통 표현 언어(CEL)로 다른 리소스의 필드를 참조하면 kro가 의존 관계를 알아냅니다. 아래는 공식 예시에서 ConfigMap을 빼고 Service 포트와 `bucketName`의 필수 조건을 더한 RGD입니다. 버킷 ARN의 경로는 ACK `Bucket`의 실제 필드에 맞췄습니다.

```yaml
apiVersion: kro.run/v1alpha1
kind: ResourceGraphDefinition
metadata:
  name: webapp
spec:
  schema:
    apiVersion: v1alpha1
    kind: WebApp
    spec:
      image: string | default=nginx
      bucketName: string | required=true
    status:
      bucketArn: ${bucket.status.ackResourceMetadata.arn}
  resources:
    - id: bucket
      template:
        apiVersion: s3.services.k8s.aws/v1alpha1
        kind: Bucket
        metadata:
          name: ${schema.spec.bucketName}
        spec:
          name: ${schema.spec.bucketName}
    - id: deployment
      template:
        apiVersion: apps/v1
        kind: Deployment
        metadata:
          name: ${schema.metadata.name}
        spec:
          selector:
            matchLabels:
              app: ${schema.metadata.name}
          template:
            metadata:
              labels:
                app: ${schema.metadata.name}
            spec:
              containers:
                - name: app
                  image: ${schema.spec.image}
                  env:
                    - name: BUCKET_ARN
                      value: ${bucket.status.ackResourceMetadata.arn}
    - id: service
      template:
        apiVersion: v1
        kind: Service
        metadata:
          name: ${deployment.metadata.name}
        spec:
          selector: ${deployment.spec.selector.matchLabels}
          ports:
            - port: 80
```

`${bucket.status.ackResourceMetadata.arn}`은 Deployment의 환경 변수와 `WebApp`의 `status.bucketArn`에 같은 값을 전달합니다. Service는 Deployment에서 레이블 선택자를 가져오므로 Deployment 다음에 만듭니다.

서로 의존하지 않는 리소스는 동시에 만들 수 있습니다. 참조할 값이 생긴 뒤에도 기다려야 한다면 RGD의 `readyWhen`에 준비 조건을 지정합니다. 삭제할 때는 의존 순서를 거꾸로 따릅니다.

{{< details title="근거와 계산 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| 관리형 요금 | EKS 가격표 서울 리전, 2026-12-15 발행. 인스턴스 100개 기준 (0.006038 + 100 × 0.000061) × 730시간 |
| 관리형의 기능 범위 | AWS의 kro 비교 문서는 업스트림과 같은 컨트롤러를 쓰고 RGD와 CEL이 똑같이 동작한다고 설명. EKS Capabilities 공통 문서는 직접 설치와 지원 범위에 차이가 있다고 안내. 확인한 문서에는 kro의 차이 목록과 제공 버전이 없음 |
| 안정성 표기 | kro 문서는 RGD를 Stable로 분류하지만 API 버전은 `v1alpha1`이며 FAQ에 호환되지 않는 변경 가능성을 명시 |
| 버킷 ARN 경로 | kro 개요의 예시는 `bucket.status.arn`을 쓰지만 ACK `Bucket` CRD에는 `status.ackResourceMetadata.arn`만 있음. EKS 문서의 예시도 후자를 사용 |
| `Graph` API | v0.10.0에 추가된 알파 기능. 새 API를 만들지 않고 리소스 묶음 하나를 직접 관리하며 기본으로 꺼져 있음 |

{{< /details >}}

## 참고 자료

- [kro v0.10.0 릴리스](https://github.com/kubernetes-sigs/kro/releases/tag/v0.10.0)
- [kro 개요](https://kro.run/docs/overview)
- [의존성과 생성 순서](https://kro.run/docs/concepts/expressions/dependencies-ordering)
- [접근 제어](https://kro.run/docs/advanced/access-control)
- [kro FAQ](https://kro.run/docs/faq)
- [Amazon EKS의 kro](https://docs.aws.amazon.com/eks/latest/userguide/kro.html)
- [EKS kro 권한 설정](https://docs.aws.amazon.com/eks/latest/userguide/kro-permissions.html)
- [EKS Capabilities 고려 사항](https://docs.aws.amazon.com/eks/latest/userguide/capabilities-considerations.html)
- [EKS kro 개념과 S3 예시](https://docs.aws.amazon.com/eks/latest/userguide/kro-concepts.html)
- [Amazon EKS 요금](https://aws.amazon.com/eks/pricing/)
- [Crossplane 문서](https://docs.crossplane.io/latest/whats-crossplane/)
