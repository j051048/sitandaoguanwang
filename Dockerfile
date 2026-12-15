# syntax=docker/dockerfile:1.7
# 斯坦道官网（Next 16 + Payload 3.94 + Postgres 17）生产镜像
FROM node:22.23-bookworm-slim AS base
# 注意：base 阶段不能设 NODE_ENV=production，否则 npm ci 会跳过 devDependencies，
# 而构建期的 tailwindcss / @tailwindcss/postcss / tsx 都在 devDependencies 里。
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# DATABASE_URL 不传给 build：buildkit 无法解析 Coolify 内网服务名，
# build.mjs 会在 DB 可达但缺表时直接失败。此处产出静态外壳，
# CMS 数据在运行期由 cacheComponents 的 'use cache' 函数拉取并缓存。
ARG NEXT_PUBLIC_SITE_URL=https://www.spaq.com.cn
ARG SITE_INDEXABLE=true
ARG NEXT_PUBLIC_SCHOOL_SELECTOR=0
ENV NEXT_PUBLIC_SCHOOL_SELECTOR=$NEXT_PUBLIC_SCHOOL_SELECTOR
ARG NEXT_PUBLIC_PLAUSIBLE_DOMAIN
ENV NEXT_PUBLIC_PLAUSIBLE_DOMAIN=$NEXT_PUBLIC_PLAUSIBLE_DOMAIN
ARG PRIVACY_INFRASTRUCTURE_ZH
ARG PRIVACY_INFRASTRUCTURE_EN
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    SITE_INDEXABLE=$SITE_INDEXABLE \
    PRIVACY_INFRASTRUCTURE_ZH=$PRIVACY_INFRASTRUCTURE_ZH \
    PRIVACY_INFRASTRUCTURE_EN=$PRIVACY_INFRASTRUCTURE_EN \
    SELF_HOSTED_IMAGES=1
RUN node --max-old-space-size=2560 scripts/build.mjs

FROM base AS runner
ARG NEXT_PUBLIC_SCHOOL_SELECTOR=0
ENV NEXT_PUBLIC_SCHOOL_SELECTOR=$NEXT_PUBLIC_SCHOOL_SELECTOR
ARG SOURCE_COMMIT
ENV GIT_COMMIT_SHA=$SOURCE_COMMIT
ARG NEXT_PUBLIC_SITE_URL=https://www.spaq.com.cn
ARG SITE_INDEXABLE=true
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    SITE_INDEXABLE=$SITE_INDEXABLE \
    FORCE_HTTPS=true
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app ./
RUN chmod +x /app/docker-entrypoint.sh
# 持久卷挂载点：Payload 本地上传目录（collections.ts: staticDir 'media'）
VOLUME ["/app/media"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["./docker-entrypoint.sh"]
