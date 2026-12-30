---
title: "kro — Kubernetes 리소스를 묶는 기준과 배포 범위"
linkTitle: "kro"
description: "kro는 서로 의존하는 리소스를 하나의 Kubernetes API로 묶어 클러스터 안에서 관리한다. 여러 클러스터에 같은 구성을 배포할 때는 Argo CD를 함께 쓴다."
date: 2026-12-30
lastmod: 2026-12-30
weight: 8
comments: false
url: "/k8s-features/08-kro/"
---

# kro — Kubernetes 리소스를 묶는 기준과 배포 범위

> kro v0.10.0(2026-11-10)과 2026-12-30에 확인한 AWS 문서를 기준으로 합니다. 요금은 2026-12-15 발행 EKS 가격표를 따릅니다. 용도와 구성 예시는 공식 문서와 예제에서 가져왔으며 직접 실험한 결과는 없습니다.

여러 팀이 같은 리소스 구성을 반복해서 쓰고, 한 리소스에서 나온 값을 다른 리소스에 넘겨야 할 때 kro(Kube Resource Orchestrator)가 유용합니다. kro는 이 구성을 하나의 Kubernetes API로 만들어 배포 뒤에도 관리하는 오픈소스 오퍼레이터입니다.

kro 공식 예시에서 앱 팀은 `WebApp`에 이미지와 버킷 이름만 적습니다. S3 버킷의 식별자가 나올 때까지 기다렸다가 앱의 환경 변수에 넣는 일은 kro가 맡습니다. EKS 문서에서는 데이터베이스와 백업, 모니터링을 한 묶음으로 표준화하는 용도도 소개합니다.

의존 관계나 공통 설정이 없는 단독 리소스에는 매니페스트나 Helm으로 충분합니다. 실행 중에 명령형 로직이 필요할 때도 선언형 도구인 kro는 맞지 않습니다.

## 노드 종류별 배치와 로드밸런싱

플랫폼 팀은 `ResourceGraphDefinition`(RGD)에 앱 팀이 입력할 필드와 하위 리소스 템플릿을 정의합니다. 노드 종류를 입력받거나 로드밸런싱 설정을 공통으로 제공할 수 있지만, kro가 직접 파드를 배치하거나 요청을 나누지는 않습니다.

| 필요한 일 | RGD에 담을 설정 | 실제 담당 |
|---|---|---|
| arm64, x86, GPU 노드에 파드 분산 배치 | `nodeSelector`, 노드 선호도(affinity), 토폴로지 분산 제약 | Kubernetes 스케줄러(`kube-scheduler`) |
| 부하에 따른 파드 증감 | 수평 파드 자동 확장기(HPA) 설정 | HPA |
| 요청 분산 | `includeWhen` 조건으로 필요한 리소스 선택 | Service, Ingress, Gateway |

arm64와 x86을 섞어 쓰려면 컨테이너 이미지도 두 아키텍처를 모두 지원해야 합니다. `includeWhen`은 리소스의 존재 여부를 결정하므로 조건이 거짓으로 바뀌면 kro가 기존 리소스도 삭제합니다.

여러 노드에서 대규모 언어 모델을 서빙할 때 파드 묶음을 복제하는 도구는 [LeaderWorkerSet]({{< relref "/platform/kubernetes/resources/09-leaderworkerset/index.md" >}})입니다. kro로는 LeaderWorkerSet과 Service, 버킷을 하나의 API로 묶을 수 있습니다.

## 여러 클러스터에 같은 구성 배포

클러스터마다 kro를 두면 Argo CD로 같은 묶음을 배포할 수 있습니다. v0.10.0의 RGD에는 대상 클러스터를 지정하는 기능이 없습니다. 로드맵에는 멀티 클러스터 항목이 있지만, 이를 다룬 KREP-012와 KREP-013 제안은 2026년 10월에 병합 없이 닫혔습니다.

아래 그림에서 클러스터 A와 B의 kro는 서로의 리소스 생성을 기다리거나 값을 주고받지 않습니다.

{{< flow src="_flow/4-여러-클러스터의-배포.json" />}}

Argo CD의 동기화 순서는 클러스터마다 RGD가 먼저 오도록 정합니다. RGD가 `Ready=True`가 된 뒤 새 API로 만든 개별 리소스인 인스턴스를 적용합니다. 그 전에는 API 서버에 해당 리소스 종류가 없어 적용이 실패할 수 있습니다. RGD와 인스턴스를 서로 다른 Argo CD Application으로 나누면 이 순서를 지키기 쉽습니다. 한 Application에 함께 넣는다면 인스턴스에 `SkipDryRunOnMissingResource=true` 옵션도 필요합니다.

S3 버킷처럼 이름이 전역에서 유일해야 하는 리소스는 클러스터마다 입력값을 달리합니다. 같은 인스턴스를 그대로 보내면 한쪽 버킷이 만들어지지 않고, 그 ARN을 기다리는 Deployment도 생기지 않을 수 있습니다.

여러 클러스터로 들어오는 요청은 클러스터 밖에서 DNS나 글로벌 로드밸런서로 나눕니다.

### 관리 클러스터 한 곳에서의 AWS 리소스 생성

AWS 리소스만 다룬다면 관리 클러스터 한 곳에 kro와 AWS Controllers for Kubernetes(ACK)를 두고 여러 리전과 계정에 리소스를 만들 수 있습니다. ACK는 Kubernetes 리소스에 적힌 선언을 읽고 AWS API를 호출하는 컨트롤러 모음입니다.

AWS의 EKS 클러스터 관리 예시에서는 kro가 VPC, 서브넷, IAM 역할, EKS 클러스터를 나타내는 ACK 리소스를 의존 순서에 맞춰 만듭니다. ACK가 AWS에 새 클러스터를 만들면 Argo CD가 그 안에 애드온을 배포합니다.

## Helm·Crossplane과의 선택 기준

Helm도 입력값만 바꿔 같은 구성을 반복 설치할 수 있습니다. 다만 Helm 자체에는 설치한 리소스를 계속 감시하는 컨트롤러가 없습니다. kro는 `WebApp`이 관리하는 Deployment를 지우면 다시 만듭니다. 필드를 직접 수정하면 템플릿에 선언한 필드만 원래 값으로 돌려놓습니다.

Crossplane은 커스텀 API와 함께 클라우드 리소스를 관리하는 프로바이더도 제공합니다. 이미 ACK로 AWS 리소스를 관리하고 Kubernetes 워크로드와 묶을 API만 필요하다면 kro가 가볍습니다.

## WebApp의 입력과 리소스 생성 순서

kro는 RGD를 검증한 뒤 새 리소스 종류를 정의하는 `CustomResourceDefinition`(CRD)을 Kubernetes API 서버에 등록합니다. 공식 예시에서 앱 팀이 각자의 네임스페이스에 적용할 `WebApp` 인스턴스는 다음과 같습니다.

```yaml
apiVersion: kro.run/v1alpha1
kind: WebApp
metadata:
  name: my-app
spec:
  image: nginx
  bucketName: my-app-assets
```

그림 왼쪽에서 플랫폼 팀이 공통으로 정하는 설정과 앱 팀이 배포마다 바꾸는 값을 구분할 수 있습니다.

{{< flow src="_flow/1-kro가-만드는-api.json" />}}

웹 앱은 S3 버킷의 식별자인 Amazon 리소스 이름(ARN)을 `BUCKET_ARN` 환경 변수로 받습니다. 순서도에서 `Bucket` 리소스가 생기는 3단계와 ARN을 읽을 수 있는 5단계 사이에 시차가 있습니다.

{{< seq src="_seq/2-버킷-arn을-기다리는-순서.json" />}}

플랫폼 팀이 공통 표현 언어(CEL)로 다른 리소스의 필드를 참조하면 kro가 생성 순서를 알아냅니다. 아래 RGD는 공식 예시에서 ConfigMap을 빼고 Service 포트와 `bucketName`의 필수 조건을 추가한 형태입니다. ARN 경로는 ACK `Bucket`의 실제 필드에 맞췄습니다.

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

`${bucket.status.ackResourceMetadata.arn}`은 Deployment의 환경 변수와 `WebApp`의 `status.bucketArn`에 같은 값을 전달합니다. Service는 Deployment에서 레이블 선택자를 가져오므로 생성 순서도 Deployment 다음입니다.

서로 의존하지 않는 리소스는 동시에 만들 수 있습니다. 참조할 값이 생긴 뒤에도 기다려야 한다면 `readyWhen`에 준비 조건을 지정합니다. 삭제 순서는 생성 순서의 역순입니다.

## 도입 전 확인할 운영 위험

| 항목 | 위험과 대응 |
|---|---|
| 직접 설치 시 권한 | Helm 차트의 역할 기반 접근 제어(RBAC) 기본값은 `unrestricted`. RGD 작성자가 사실상 클러스터 관리자 권한을 얻으므로 운영에서는 `aggregation`으로 전환하고 인스턴스와 `/status`, 하위 리소스 권한을 별도 부여 |
| API 호환성 | `v1alpha1` API는 기존 구성과 호환되지 않게 바뀔 수 있음 |
| RGD 갱신 | 검증에 실패하면 새 리비전을 만들지 않음. 리비전 생성 후 컴파일에 실패하면 이전 리비전으로 자동 복귀하지 않고 유효한 RGD를 다시 적용할 때까지 인스턴스 갱신 중단 |
| 데이터 보존 | 인스턴스를 지우면 하위 리소스도 삭제. 데이터를 남기는 `kro.run/deletion-policy`는 v0.10.0에서 기본으로 꺼진 알파 기능 |

Argo CD의 기본 추적 방식을 쓴다면 RGD의 각 하위 리소스 템플릿에 `argocd.argoproj.io/tracking-id` 어노테이션이 필요합니다.

## EKS 관리형과 직접 설치의 차이

EKS Capabilities에서 kro를 켜면 AWS가 컨트롤러 패치와 고가용성을 맡습니다. 특정 버전이나 기능이 필요하면 관리형의 지원 범위를 먼저 확인합니다. 버전은 `aws eks describe-capability`로 조회할 수 있습니다.

| 항목 | EKS 관리형 | 직접 설치 |
|---|---|---|
| 컨트롤러 실행 위치 | 워커 노드 밖 | 클러스터의 워커 노드 |
| 버전과 기능 플래그 | AWS가 결정 | 직접 선택 |
| 비용(서울) | kro 기능 하나에 시간당 0.006038달러, 인스턴스 하나에 시간당 0.000061달러 | 컨트롤러가 쓰는 노드 자원과 운영 비용 |

관리형 kro 하나로 인스턴스 100개를 한 달(730시간) 관리하면 약 8.9달러입니다. 관리형 ACK를 함께 쓰면 ACK 기능과 ACK 리소스 요금이 따로 붙습니다.

### 관리형 kro와 ACK에 필요한 권한

그림에서 클러스터 안의 `Bucket`과 실제 S3 버킷을 구분하면 어느 컨트롤러에 S3 접근 권한이 필요한지 알 수 있습니다.

{{< flow src="_flow/3-eks-관리형의-경계.json" />}}

관리형 kro를 만들 때는 AWS 접근 권한을 관리하는 IAM 역할을 지정합니다. kro는 AWS API를 호출하지 않으므로 이 역할에는 신뢰 정책만 필요합니다. S3 접근 권한은 ACK의 IAM 역할에 줍니다.

기본 정책 `AmazonEKSKROPolicy`는 RGD와 인스턴스, 클러스터 전체의 CRD 관리 권한을 부여합니다. Deployment, Service, ACK의 `Bucket` 등은 EKS 액세스 항목(access entry) 정책이나 Kubernetes RBAC로 kro에 따로 허용합니다. 클러스터 관리자 정책을 붙이면 RGD 작성자도 사실상 같은 권한을 얻으므로 필요한 리소스만 허용합니다.

{{< details title="근거와 계산 조건" closed="true" >}}

| 항목 | 조건과 한계 |
|---|---|
| 관리형 요금 | 2026-12-15 발행 EKS 가격표 서울 리전 기준. 인스턴스 100개에 (0.006038 + 100 × 0.000061) × 730시간 |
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
- [kro 로드맵](https://github.com/kubernetes-sigs/kro/blob/v0.10.0/docs/v1-roadmap.md)
- [KREP-012 Cluster Targets 제안](https://github.com/kubernetes-sigs/kro/pull/1064)
- [KREP-013 멀티 클러스터 제안](https://github.com/kubernetes-sigs/kro/pull/1223)
- [Argo CD, 새 커스텀 리소스의 dry-run 생략](https://argo-cd.readthedocs.io/en/stable/user-guide/sync-options/#skip-dry-run-for-new-custom-resources-types)
- [AWS, ACK·kro·Argo CD로 EKS 클러스터 관리](https://aws.amazon.com/blogs/containers/simplify-kubernetes-cluster-management-using-ack-kro-and-amazon-eks/)
- [Crossplane 문서](https://docs.crossplane.io/latest/whats-crossplane/)
