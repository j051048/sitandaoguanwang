import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Third batch: operations entities and scheduled-publishing fields.
 *
 * The previous review migration was written as raw SQL and has no Payload
 * snapshot, so this migration is intentionally additive and idempotent. It must
 * run after 20261204_213500_review_workflow and never removes review columns in
 * its down migration.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN CREATE TYPE "public"."enum_leads_status" AS ENUM('new', 'contacted', 'qualified', 'proposal', 'won', 'lost'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN CREATE TYPE "public"."enum_knowledge_category" AS ENUM('company', 'product', 'technology', 'industry', 'solution', 'case', 'support', 'sales'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN CREATE TYPE "public"."enum_knowledge_visibility" AS ENUM('public', 'internal', 'confidential'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN CREATE TYPE "public"."enum_seo_audits_status" AS ENUM('pass', 'warn', 'fail'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN CREATE TYPE "public"."enum_audit_logs_action" AS ENUM('create', 'update', 'publish', 'delete', 'login', 'logout', 'convert', 'schedule'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE TABLE IF NOT EXISTS "leads" (
      "id" serial PRIMARY KEY NOT NULL,
      "inquiry_id" integer NOT NULL,
      "reference" varchar NOT NULL,
      "name" varchar NOT NULL,
      "contact" varchar NOT NULL,
      "organization" varchar,
      "subject" varchar,
      "message" varchar,
      "status" "enum_leads_status" DEFAULT 'new',
      "owner_id" integer,
      "notes" varchar,
      "converted_at" timestamp(3) with time zone NOT NULL,
      "converted_by_id" integer,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "deleted_at" timestamp(3) with time zone
    );
    CREATE TABLE IF NOT EXISTS "knowledge" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "summary" varchar NOT NULL,
      "body" varchar NOT NULL,
      "category" "enum_knowledge_category" NOT NULL,
      "visibility" "enum_knowledge_visibility" DEFAULT 'internal' NOT NULL,
      "ai_use" boolean DEFAULT false,
      "source_url" varchar,
      "owner_id" integer,
      "internal_note" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "seo_audits" (
      "id" serial PRIMARY KEY NOT NULL,
      "status" "enum_seo_audits_status" NOT NULL,
      "site_url" varchar NOT NULL,
      "duration_ms" numeric,
      "results" jsonb NOT NULL,
      "user_id" integer,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "audit_logs" (
      "id" serial PRIMARY KEY NOT NULL,
      "action" "enum_audit_logs_action" NOT NULL,
      "collection" varchar NOT NULL,
      "document_id" varchar,
      "label" varchar,
      "summary" varchar NOT NULL,
      "user_id" integer,
      "user_email" varchar,
      "ip_hash" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp(3) with time zone;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "lead_id" integer;
    ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "converted_at" timestamp(3) with time zone;

    ALTER TABLE "solutions" ADD COLUMN IF NOT EXISTS "publish_at" timestamp(3) with time zone;
    ALTER TABLE "solutions" ADD COLUMN IF NOT EXISTS "publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "solutions" ADD COLUMN IF NOT EXISTS "last_publish_error" varchar;
    ALTER TABLE "_solutions_v" ADD COLUMN IF NOT EXISTS "version_publish_at" timestamp(3) with time zone;
    ALTER TABLE "_solutions_v" ADD COLUMN IF NOT EXISTS "version_publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "_solutions_v" ADD COLUMN IF NOT EXISTS "version_last_publish_error" varchar;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "publish_at" timestamp(3) with time zone;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "last_publish_error" varchar;
    ALTER TABLE "_products_v" ADD COLUMN IF NOT EXISTS "version_publish_at" timestamp(3) with time zone;
    ALTER TABLE "_products_v" ADD COLUMN IF NOT EXISTS "version_publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "_products_v" ADD COLUMN IF NOT EXISTS "version_last_publish_error" varchar;
    ALTER TABLE "cases" ADD COLUMN IF NOT EXISTS "publish_at" timestamp(3) with time zone;
    ALTER TABLE "cases" ADD COLUMN IF NOT EXISTS "publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "cases" ADD COLUMN IF NOT EXISTS "last_publish_error" varchar;
    ALTER TABLE "_cases_v" ADD COLUMN IF NOT EXISTS "version_publish_at" timestamp(3) with time zone;
    ALTER TABLE "_cases_v" ADD COLUMN IF NOT EXISTS "version_publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "_cases_v" ADD COLUMN IF NOT EXISTS "version_last_publish_error" varchar;
    ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "publish_at" timestamp(3) with time zone;
    ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "last_publish_error" varchar;
    ALTER TABLE "_articles_v" ADD COLUMN IF NOT EXISTS "version_publish_at" timestamp(3) with time zone;
    ALTER TABLE "_articles_v" ADD COLUMN IF NOT EXISTS "version_publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "_articles_v" ADD COLUMN IF NOT EXISTS "version_last_publish_error" varchar;
    ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "publish_at" timestamp(3) with time zone;
    ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "last_publish_error" varchar;
    ALTER TABLE "_resources_v" ADD COLUMN IF NOT EXISTS "version_publish_at" timestamp(3) with time zone;
    ALTER TABLE "_resources_v" ADD COLUMN IF NOT EXISTS "version_publish_attempts" numeric DEFAULT 0;
    ALTER TABLE "_resources_v" ADD COLUMN IF NOT EXISTS "version_last_publish_error" varchar;

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "leads_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "knowledge_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "seo_audits_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "audit_logs_id" integer;

    ALTER TABLE "leads" DROP CONSTRAINT IF EXISTS "leads_inquiry_id_inquiries_id_fk";
    ALTER TABLE "leads" ADD CONSTRAINT "leads_inquiry_id_inquiries_id_fk" FOREIGN KEY ("inquiry_id") REFERENCES "public"."inquiries"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "leads" DROP CONSTRAINT IF EXISTS "leads_owner_id_users_id_fk";
    ALTER TABLE "leads" ADD CONSTRAINT "leads_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "leads" DROP CONSTRAINT IF EXISTS "leads_converted_by_id_users_id_fk";
    ALTER TABLE "leads" ADD CONSTRAINT "leads_converted_by_id_users_id_fk" FOREIGN KEY ("converted_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "knowledge" DROP CONSTRAINT IF EXISTS "knowledge_owner_id_users_id_fk";
    ALTER TABLE "knowledge" ADD CONSTRAINT "knowledge_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "seo_audits" DROP CONSTRAINT IF EXISTS "seo_audits_user_id_users_id_fk";
    ALTER TABLE "seo_audits" ADD CONSTRAINT "seo_audits_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "audit_logs" DROP CONSTRAINT IF EXISTS "audit_logs_user_id_users_id_fk";
    ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "inquiries" DROP CONSTRAINT IF EXISTS "inquiries_lead_id_leads_id_fk";
    ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;

    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_leads_fk";
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_knowledge_fk";
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_knowledge_fk" FOREIGN KEY ("knowledge_id") REFERENCES "public"."knowledge"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_seo_audits_fk";
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_seo_audits_fk" FOREIGN KEY ("seo_audits_id") REFERENCES "public"."seo_audits"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_audit_logs_fk";
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_logs_fk" FOREIGN KEY ("audit_logs_id") REFERENCES "public"."audit_logs"("id") ON DELETE cascade ON UPDATE no action;

    CREATE UNIQUE INDEX IF NOT EXISTS "leads_inquiry_idx" ON "leads" USING btree ("inquiry_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "leads_reference_idx" ON "leads" USING btree ("reference");
    CREATE INDEX IF NOT EXISTS "leads_owner_idx" ON "leads" USING btree ("owner_id");
    CREATE INDEX IF NOT EXISTS "leads_converted_by_idx" ON "leads" USING btree ("converted_by_id");
    CREATE INDEX IF NOT EXISTS "leads_updated_at_idx" ON "leads" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "leads_created_at_idx" ON "leads" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "leads_deleted_at_idx" ON "leads" USING btree ("deleted_at");
    CREATE INDEX IF NOT EXISTS "knowledge_owner_idx" ON "knowledge" USING btree ("owner_id");
    CREATE INDEX IF NOT EXISTS "knowledge_updated_at_idx" ON "knowledge" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "knowledge_created_at_idx" ON "knowledge" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "seo_audits_user_idx" ON "seo_audits" USING btree ("user_id");
    CREATE INDEX IF NOT EXISTS "seo_audits_updated_at_idx" ON "seo_audits" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "seo_audits_created_at_idx" ON "seo_audits" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "audit_logs_user_idx" ON "audit_logs" USING btree ("user_id");
    CREATE INDEX IF NOT EXISTS "audit_logs_updated_at_idx" ON "audit_logs" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "media_deleted_at_idx" ON "media" USING btree ("deleted_at");
    CREATE INDEX IF NOT EXISTS "inquiries_lead_idx" ON "inquiries" USING btree ("lead_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_leads_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_knowledge_id_idx" ON "payload_locked_documents_rels" USING btree ("knowledge_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_seo_audits_id_idx" ON "payload_locked_documents_rels" USING btree ("seo_audits_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_audit_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_logs_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "leads_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "knowledge_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "seo_audits_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "audit_logs_id";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "lead_id";
    ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "converted_at";
    DROP TABLE IF EXISTS "audit_logs" CASCADE;
    DROP TABLE IF EXISTS "seo_audits" CASCADE;
    DROP TABLE IF EXISTS "knowledge" CASCADE;
    DROP TABLE IF EXISTS "leads" CASCADE;
    ALTER TABLE "solutions" DROP COLUMN IF EXISTS "publish_at", DROP COLUMN IF EXISTS "publish_attempts", DROP COLUMN IF EXISTS "last_publish_error";
    ALTER TABLE "_solutions_v" DROP COLUMN IF EXISTS "version_publish_at", DROP COLUMN IF EXISTS "version_publish_attempts", DROP COLUMN IF EXISTS "version_last_publish_error";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "publish_at", DROP COLUMN IF EXISTS "publish_attempts", DROP COLUMN IF EXISTS "last_publish_error";
    ALTER TABLE "_products_v" DROP COLUMN IF EXISTS "version_publish_at", DROP COLUMN IF EXISTS "version_publish_attempts", DROP COLUMN IF EXISTS "version_last_publish_error";
    ALTER TABLE "cases" DROP COLUMN IF EXISTS "publish_at", DROP COLUMN IF EXISTS "publish_attempts", DROP COLUMN IF EXISTS "last_publish_error";
    ALTER TABLE "_cases_v" DROP COLUMN IF EXISTS "version_publish_at", DROP COLUMN IF EXISTS "version_publish_attempts", DROP COLUMN IF EXISTS "version_last_publish_error";
    ALTER TABLE "articles" DROP COLUMN IF EXISTS "publish_at", DROP COLUMN IF EXISTS "publish_attempts", DROP COLUMN IF EXISTS "last_publish_error";
    ALTER TABLE "_articles_v" DROP COLUMN IF EXISTS "version_publish_at", DROP COLUMN IF EXISTS "version_publish_attempts", DROP COLUMN IF EXISTS "version_last_publish_error";
    ALTER TABLE "resources" DROP COLUMN IF EXISTS "publish_at", DROP COLUMN IF EXISTS "publish_attempts", DROP COLUMN IF EXISTS "last_publish_error";
    ALTER TABLE "_resources_v" DROP COLUMN IF EXISTS "version_publish_at", DROP COLUMN IF EXISTS "version_publish_attempts", DROP COLUMN IF EXISTS "version_last_publish_error";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "deleted_at";
    DROP TYPE IF EXISTS "public"."enum_audit_logs_action";
    DROP TYPE IF EXISTS "public"."enum_seo_audits_status";
    DROP TYPE IF EXISTS "public"."enum_knowledge_visibility";
    DROP TYPE IF EXISTS "public"."enum_knowledge_category";
    DROP TYPE IF EXISTS "public"."enum_leads_status";
  `)
}
