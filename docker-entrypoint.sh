#!/bin/sh
set -e

# 迁移必须在启动前跑：build 阶段不接数据库（buildkit 解析不到 Coolify 内网服务名），
# 所以 schema 只能在这里建立。
if [ -n "$DATABASE_URL" ] && [ "${RUN_MIGRATIONS:-1}" = "1" ]; then
  echo "[entrypoint] running payload migrations..."
  npx --no-install payload migrate || {
    echo "[entrypoint] migration failed; container will not start" >&2
    exit 1
  }
  echo "[entrypoint] migrations ok"
fi

# 内容守卫：旧站遗留内容（中合众等）会被自动清理并补齐斯坦道内容；空库也会自动导入。
# 目标内容已就绪时直接跳过，不覆盖后台已有数据。
# RUN_SEED=0 只关闭空库自动导入，遗留内容清理仍会执行；RUN_SEED=1 强制补齐。
if [ -n "$DATABASE_URL" ]; then
  echo "[entrypoint] ensuring Standards site content..."
  node_modules/.bin/tsx --env-file-if-exists=.env.local scripts/ensure-target-content.ts || echo "[entrypoint] content setup failed (continuing)"
fi

exec node scripts/start.mjs
