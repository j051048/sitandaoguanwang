import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A01/A02：按入口区分咨询表单，并补齐跟进安排字段。
 *
 * - 旧记录 mode 默认 'general'，name/message 允许为空（新入口不再强制）。
 * - 本迁移只加列/放宽约束，不改写任何客户内容，可安全回滚。
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_inquiries_mode" AS ENUM('general', 'demo', 'quote', 'device', 'plan');
    CREATE TYPE "public"."enum_inquiries_outcome" AS ENUM('', 'contacted', 'quoted', 'won', 'deferred', 'lost', 'invalid');
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "mode" "enum_inquiries_mode" DEFAULT 'general' NOT NULL;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "summary" varchar;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "scenario" varchar;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "device_note" varchar;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "follow_up_at" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "outcome" "enum_inquiries_outcome" DEFAULT '';
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "first_contacted_at" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "reminder_sent_at" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ALTER COLUMN "name" DROP NOT NULL;
    ALTER TABLE "inquiries" ALTER COLUMN "message" DROP NOT NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "inquiries" SET "name" = '（旧数据缺姓名）' WHERE "name" IS NULL;
    UPDATE "inquiries" SET "message" = '' WHERE "message" IS NULL;
    ALTER TABLE "inquiries" ALTER COLUMN "name" SET NOT NULL;
    ALTER TABLE "inquiries" ALTER COLUMN "message" SET NOT NULL;
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "reminder_sent_at";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "first_contacted_at";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "outcome";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "follow_up_at";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "device_note";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "scenario";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "summary";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "mode";
    DROP TYPE IF EXISTS "public"."enum_inquiries_outcome";
    DROP TYPE IF EXISTS "public"."enum_inquiries_mode";
  `)
}
