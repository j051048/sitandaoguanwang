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

# 首次空库需要种子数据（管理员账号、内置内容）。默认不跑，避免覆盖已有内容。
if [ "${RUN_SEED:-0}" = "1" ]; then
  echo "[entrypoint] seeding (first deploy only)..."
  node_modules/.bin/tsx --env-file-if-exists=.env.local scripts/seed.ts || echo "[entrypoint] seed failed (continuing)"
fi

exec node scripts/start.mjs
