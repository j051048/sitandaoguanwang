import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * C01：后台咨询列表改为服务端筛选 + 分页后补的索引。
 * 三个索引都用于收件箱的固定查询形状：
 * - status + created_at：按状态分段并保持时间倒序；
 * - follow_up_at：待回访筛选与提醒任务；
 * - contact：同一联系方式计数（只提示、不合并）。
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "inquiries_status_created_idx"
      ON "inquiries" USING btree ("status", "created_at" DESC);
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "inquiries_follow_up_idx"
      ON "inquiries" USING btree ("follow_up_at");
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "inquiries_contact_idx"
      ON "inquiries" USING btree ("contact");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP INDEX IF EXISTS "inquiries_contact_idx";`)
  await db.execute(sql`DROP INDEX IF EXISTS "inquiries_follow_up_idx";`)
  await db.execute(sql`DROP INDEX IF EXISTS "inquiries_status_created_idx";`)
}
