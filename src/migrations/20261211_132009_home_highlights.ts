import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_highlights_review_status" AS ENUM('draft', 'pending', 'approved', 'changes_requested');
  CREATE TYPE "public"."enum_home_highlights_link_type" AS ENUM('school', 'solution', 'product', 'custom');
  CREATE TYPE "public"."enum_home_highlights_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_highlights_v_version_review_status" AS ENUM('draft', 'pending', 'approved', 'changes_requested');
  CREATE TYPE "public"."enum__home_highlights_v_version_link_type" AS ENUM('school', 'solution', 'product', 'custom');
  CREATE TYPE "public"."enum__home_highlights_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "home_highlights" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"evidence" varchar,
  	"review_status" "enum_home_highlights_review_status" DEFAULT 'draft',
  	"review_note" varchar,
  	"reviewed_by_id" integer,
  	"review_fingerprint" varchar,
  	"submitted_at" timestamp(3) with time zone,
  	"reviewed_at" timestamp(3) with time zone,
  	"featured" boolean DEFAULT false,
  	"sort_order" numeric DEFAULT 100,
  	"publish_at" timestamp(3) with time zone,
  	"publish_attempts" numeric DEFAULT 0,
  	"last_publish_error" varchar,
  	"last_edited_by_id" integer,
  	"link_type" "enum_home_highlights_link_type" DEFAULT 'school',
  	"solution_id" integer,
  	"product_id" integer,
  	"custom_href" varchar,
  	"image_alt" varchar,
  	"source_url" varchar,
  	"slug" varchar,
  	"image_path" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_home_highlights_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_home_highlights_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_description" varchar,
  	"version_image_id" integer,
  	"version_evidence" varchar,
  	"version_review_status" "enum__home_highlights_v_version_review_status" DEFAULT 'draft',
  	"version_review_note" varchar,
  	"version_reviewed_by_id" integer,
  	"version_review_fingerprint" varchar,
  	"version_submitted_at" timestamp(3) with time zone,
  	"version_reviewed_at" timestamp(3) with time zone,
  	"version_featured" boolean DEFAULT false,
  	"version_sort_order" numeric DEFAULT 100,
  	"version_publish_at" timestamp(3) with time zone,
  	"version_publish_attempts" numeric DEFAULT 0,
  	"version_last_publish_error" varchar,
  	"version_last_edited_by_id" integer,
  	"version_link_type" "enum__home_highlights_v_version_link_type" DEFAULT 'school',
  	"version_solution_id" integer,
  	"version_product_id" integer,
  	"version_custom_href" varchar,
  	"version_image_alt" varchar,
  	"version_source_url" varchar,
  	"version_slug" varchar,
  	"version_image_path" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__home_highlights_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "home_highlights_id" integer;
  ALTER TABLE "home_highlights" ADD CONSTRAINT "home_highlights_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_highlights" ADD CONSTRAINT "home_highlights_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_highlights" ADD CONSTRAINT "home_highlights_last_edited_by_id_users_id_fk" FOREIGN KEY ("last_edited_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_highlights" ADD CONSTRAINT "home_highlights_solution_id_solutions_id_fk" FOREIGN KEY ("solution_id") REFERENCES "public"."solutions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_highlights" ADD CONSTRAINT "home_highlights_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_parent_id_home_highlights_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home_highlights"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_version_reviewed_by_id_users_id_fk" FOREIGN KEY ("version_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_version_last_edited_by_id_users_id_fk" FOREIGN KEY ("version_last_edited_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_version_solution_id_solutions_id_fk" FOREIGN KEY ("version_solution_id") REFERENCES "public"."solutions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_highlights_image_idx" ON "home_highlights" USING btree ("image_id");
  CREATE INDEX "home_highlights_reviewed_by_idx" ON "home_highlights" USING btree ("reviewed_by_id");
  CREATE INDEX "home_highlights_last_edited_by_idx" ON "home_highlights" USING btree ("last_edited_by_id");
  CREATE INDEX "home_highlights_solution_idx" ON "home_highlights" USING btree ("solution_id");
  CREATE INDEX "home_highlights_product_idx" ON "home_highlights" USING btree ("product_id");
  CREATE UNIQUE INDEX "home_highlights_slug_idx" ON "home_highlights" USING btree ("slug");
  CREATE INDEX "home_highlights_updated_at_idx" ON "home_highlights" USING btree ("updated_at");
  CREATE INDEX "home_highlights_created_at_idx" ON "home_highlights" USING btree ("created_at");
  CREATE INDEX "home_highlights_deleted_at_idx" ON "home_highlights" USING btree ("deleted_at");
  CREATE INDEX "home_highlights__status_idx" ON "home_highlights" USING btree ("_status");
  CREATE INDEX "_home_highlights_v_parent_idx" ON "_home_highlights_v" USING btree ("parent_id");
  CREATE INDEX "_home_highlights_v_version_version_image_idx" ON "_home_highlights_v" USING btree ("version_image_id");
  CREATE INDEX "_home_highlights_v_version_version_reviewed_by_idx" ON "_home_highlights_v" USING btree ("version_reviewed_by_id");
  CREATE INDEX "_home_highlights_v_version_version_last_edited_by_idx" ON "_home_highlights_v" USING btree ("version_last_edited_by_id");
  CREATE INDEX "_home_highlights_v_version_version_solution_idx" ON "_home_highlights_v" USING btree ("version_solution_id");
  CREATE INDEX "_home_highlights_v_version_version_product_idx" ON "_home_highlights_v" USING btree ("version_product_id");
  CREATE INDEX "_home_highlights_v_version_version_slug_idx" ON "_home_highlights_v" USING btree ("version_slug");
  CREATE INDEX "_home_highlights_v_version_version_updated_at_idx" ON "_home_highlights_v" USING btree ("version_updated_at");
  CREATE INDEX "_home_highlights_v_version_version_created_at_idx" ON "_home_highlights_v" USING btree ("version_created_at");
  CREATE INDEX "_home_highlights_v_version_version_deleted_at_idx" ON "_home_highlights_v" USING btree ("version_deleted_at");
  CREATE INDEX "_home_highlights_v_version_version__status_idx" ON "_home_highlights_v" USING btree ("version__status");
  CREATE INDEX "_home_highlights_v_created_at_idx" ON "_home_highlights_v" USING btree ("created_at");
  CREATE INDEX "_home_highlights_v_updated_at_idx" ON "_home_highlights_v" USING btree ("updated_at");
  CREATE INDEX "_home_highlights_v_latest_idx" ON "_home_highlights_v" USING btree ("latest");
  CREATE INDEX "_home_highlights_v_autosave_idx" ON "_home_highlights_v" USING btree ("autosave");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_home_highlights_fk" FOREIGN KEY ("home_highlights_id") REFERENCES "public"."home_highlights"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_home_highlights_id_idx" ON "payload_locked_documents_rels" USING btree ("home_highlights_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_home_highlights_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_home_highlights_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "home_highlights_id";
  DROP TABLE IF EXISTS "home_highlights" CASCADE;
  DROP TABLE IF EXISTS "_home_highlights_v" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_home_highlights_review_status";
  DROP TYPE IF EXISTS "public"."enum_home_highlights_link_type";
  DROP TYPE IF EXISTS "public"."enum_home_highlights_status";
  DROP TYPE IF EXISTS "public"."enum__home_highlights_v_version_review_status";
  DROP TYPE IF EXISTS "public"."enum__home_highlights_v_version_link_type";
  DROP TYPE IF EXISTS "public"."enum__home_highlights_v_version_status";`)
}
