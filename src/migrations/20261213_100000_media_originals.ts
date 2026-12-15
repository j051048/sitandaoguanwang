import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A04：媒体原件受控存档。
 *
 * - `original_*` 只记录存档位置、校验值与字节数，字段对编辑可见、对匿名请求不可读。
 * - 只加可空列，旧素材保持“没有存档原件”的真实状态；可重跑、可回退。
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "original_archive" varchar;
    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "original_path" varchar;
    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "original_sha256" varchar;
    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "original_bytes" numeric;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "media" DROP COLUMN IF EXISTS "original_bytes";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "original_sha256";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "original_path";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "original_archive";
  `)
}
