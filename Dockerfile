# Build stage — pin Hugo extended (hugo-book theme needs >= 0.158)
# digest 는 2026-12-26 확인: docker.io/library/debian:trixie-20261218-slim(멀티아치 index)
FROM debian:trixie-20261218-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS builder
ARG HUGO_VERSION=0.174.0
# git 은 enableGitInfo(hugo.toml) 때문에 필요하다. Hugo 가 파일별 마지막 커밋
# 시각을 읽어 .Lastmod 를 채우는데, 바이너리가 없으면 그 값이 비어버린다.
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates git \
    && curl -sL "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-amd64.tar.gz" \
       | tar -xz -C /usr/local/bin hugo \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY . .
# Docker 안에서는 /src 의 소유자가 빌드 사용자와 달라 git 이 "dubious ownership"
# 으로 거부한다. 그러면 enableGitInfo 가 조용히 빈 값을 내므로 예외로 등록한다.
RUN git config --global --add safe.directory /src

# --enableGitInfo 를 hugo.toml 이 아니라 여기 둔다. 이 옵션은 빌드 환경에
# 의존한다 — 빌더에 git 바이너리가 있어야 하고(위 apt 목록), /src 가
# safe.directory 여야 하고(바로 위), CI checkout 이 full clone 이어야 한다
# (.github/workflows 의 fetch-depth: 0). 그 전제들과 같은 자리에 두는 편이
# 읽기 쉽다.
#
# 그리고 hugo.toml 에 두면 위험하다. enableGitInfo 는 최상위 키인데 [outputs]
# 같은 테이블 헤더 뒤로 밀리면 TOML 이 그 테이블의 하위 키로 파싱해 조용히
# 무효가 된다 — hugo 는 경고 한 줄만 낸다:
#   WARN  Unknown kind "enablegitinfo" in outputs configuration.
# 형제 브랜치가 hugo.toml 의 같은 영역에 [outputs] 를 추가하고 있어서 머지 후
# 정확히 그 사고가 났다(통합 머지에서 실제로 밟았다). CLI 플래그는 그 위험이
# 없고, hugo.toml 쪽 충돌 표면도 [params] 한 줄로 줄어든다.
RUN hugo --gc --minify --enableGitInfo

# 텍스트 자산 사전 압축 — nginx gzip_static 이 이 .gz 를 그대로 낸다.
# 빌드 시점에 -9 로 압축해 두면 요청마다 CPU 를 쓰지 않으면서 런타임 기본값(-6)
# 보다 압축률이 높다. 원본은 -k 로 남겨 gzip 을 못 받는 클라이언트에 대응한다.
# 1KB 미만은 건너뛴다 — 헤더 오버헤드가 이득을 먹는다.
RUN find /src/public -type f \
      \( -name '*.html' -o -name '*.css'  -o -name '*.js'   -o -name '*.json' \
      -o -name '*.xml'  -o -name '*.txt'  -o -name '*.svg'  -o -name '*.md'   \
      -o -name '*.webmanifest' \) \
      -size +1k -exec gzip -9 -k -f {} +

# Serve stage
# digest 는 2026-12-26 확인: docker.io/library/nginx:1.31.11-alpine3.24(멀티아치 index)
FROM nginx:1.31.11-alpine3.24@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8
# 기본 설정을 덮는다. 기본값으로 서빙하는 동안 압축·캐시·404·리다이렉트 스킴이
# 전부 깨져 있었다 — 자세한 근거는 nginx/default.conf 주석.
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /src/public /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
