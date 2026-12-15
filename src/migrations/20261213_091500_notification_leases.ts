import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A01/A02：咨询通知与回访提醒改为带租约的持久队列。
 *
 * - 新增可领取/可过期/可回写的队列字段，业务行与待发状态保持同一行落库。
 * - 只加列与索引，不改写任何客户内容；`IF NOT EXISTS` 保证可重跑。
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "reminder_attempts" numeric DEFAULT 0;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "reminder_next_attempt_at" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "reminder_lease_until" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "reminder_token" varchar;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "notification_lease_until" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "notification_token" varchar;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "notification_next_attempt_at" timestamp(3) with time zone;
    CREATE INDEX IF NOT EXISTS "inquiries_notification_due_idx" ON "inquiries" ("notification_status", "notification_next_attempt_at");
    CREATE INDEX IF NOT EXISTS "inquiries_reminder_due_idx" ON "inquiries" ("follow_up_at") WHERE "follow_up_at" IS NOT NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "inquiries_reminder_due_idx";
    DROP INDEX IF EXISTS "inquiries_notification_due_idx";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "notification_next_attempt_at";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "notification_token";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "notification_lease_until";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "reminder_token";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "reminder_lease_until";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "reminder_next_attempt_at";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "reminder_attempts";
  `)
}
