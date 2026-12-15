import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Generated from the pre-upgrade database schema and the current Payload snapshot.
// Existing indexes are kept or renamed in place; enum-backed columns are normalised before casting.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
CREATE TYPE "public"."enum_products_product_kind" AS ENUM('hardware', 'software', 'service');

CREATE TYPE "public"."enum_products_subcategory" AS ENUM('行业专业定制系列', '油类质量监测系列', '粮食质量检测系列', '农产品/水产品质量安全');

CREATE TYPE "public"."enum__products_v_version_product_kind" AS ENUM('hardware', 'software', 'service');

CREATE TYPE "public"."enum__products_v_version_subcategory" AS ENUM('行业专业定制系列', '油类质量监测系列', '粮食质量检测系列', '农产品/水产品质量安全');

CREATE TYPE "public"."enum_solutions_group_slug" AS ENUM('ocean', 'aquaculture', 'surface-water', 'groundwater', 'catering', 'food-safety');

CREATE TYPE "public"."enum__solutions_v_version_group_slug" AS ENUM('ocean', 'aquaculture', 'surface-water', 'groundwater', 'catering', 'food-safety');

CREATE TYPE "public"."enum_cases_group_slug" AS ENUM('ocean', 'aquaculture', 'water', 'catering', 'food-safety');

CREATE TYPE "public"."enum__cases_v_version_group_slug" AS ENUM('ocean', 'aquaculture', 'water', 'catering', 'food-safety');

CREATE TYPE "public"."enum_research_page_directions_icon" AS ENUM('flask', 'workflow', 'map-pin');

CREATE TABLE "products_gallery" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"image_id" integer,
	"image_path" varchar,
	"label" varchar
);

CREATE TABLE "_products_v_version_gallery" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"image_id" integer,
	"image_path" varchar,
	"label" varchar,
	"_uuid" varchar
);

CREATE TABLE "solutions_gallery" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"image_id" integer,
	"image_path" varchar,
	"label" varchar
);

CREATE TABLE "_solutions_v_version_gallery" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"image_id" integer,
	"image_path" varchar,
	"label" varchar,
	"_uuid" varchar
);

CREATE TABLE "resources_images" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"image_id" integer,
	"image_path" varchar,
	"label" varchar
);

CREATE TABLE "_resources_v_version_images" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"image_id" integer,
	"image_path" varchar,
	"label" varchar,
	"_uuid" varchar
);

CREATE TABLE "home_page_milestones" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"year" varchar,
	"title_zh" varchar,
	"title_en" varchar,
	"detail_zh" varchar,
	"detail_en" varchar
);

CREATE TABLE "home_page_strengths" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"value_zh" varchar,
	"value_en" varchar,
	"title_zh" varchar,
	"title_en" varchar,
	"detail_zh" varchar,
	"detail_en" varchar
);

CREATE TABLE "home_page_credentials" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"text_zh" varchar,
	"text_en" varchar
);

CREATE TABLE "home_page" (
	"id" serial PRIMARY KEY NOT NULL,
	"hero_image_id" integer,
	"hero_image_path" varchar,
	"hero_image_alt_zh" varchar,
	"hero_image_alt_en" varchar,
	"hero_trust_zh" varchar,
	"hero_trust_en" varchar,
	"hero_title_zh" varchar,
	"hero_title_en" varchar,
	"hero_description_zh" varchar,
	"hero_description_en" varchar,
	"hero_primary_label_zh" varchar,
	"hero_primary_label_en" varchar,
	"hero_primary_href" varchar,
	"hero_secondary_label_zh" varchar,
	"hero_secondary_label_en" varchar,
	"hero_secondary_href" varchar,
	"hero_spotlight_label_zh" varchar,
	"hero_spotlight_label_en" varchar,
	"hero_spotlight_href" varchar,
	"hero_spotlight_text_zh" varchar,
	"hero_spotlight_text_en" varchar,
	"seo_title" varchar,
	"seo_description" varchar,
	"capabilities_title_zh" varchar,
	"capabilities_title_en" varchar,
	"capabilities_intro_zh" varchar,
	"capabilities_intro_en" varchar,
	"applications_title_zh" varchar,
	"applications_title_en" varchar,
	"applications_browse_heading_zh" varchar,
	"applications_browse_heading_en" varchar,
	"applications_empty_zh" varchar,
	"applications_empty_en" varchar,
	"products_title_zh" varchar,
	"products_title_en" varchar,
	"products_link_zh" varchar,
	"products_link_en" varchar,
	"cases_title_zh" varchar,
	"cases_title_en" varchar,
	"cases_link_zh" varchar,
	"cases_link_en" varchar,
	"about_title_zh" varchar,
	"about_title_en" varchar,
	"about_image_id" integer,
	"about_image_path" varchar,
	"about_image_alt_zh" varchar,
	"about_image_alt_en" varchar,
	"about_copy_zh" varchar,
	"about_copy_en" varchar,
	"credentials_link_zh" varchar,
	"credentials_link_en" varchar,
	"company_link_zh" varchar,
	"company_link_en" varchar,
	"qr_image_id" integer,
	"qr_image_path" varchar,
	"qr_title_zh" varchar,
	"qr_title_en" varchar,
	"qr_note_zh" varchar,
	"qr_note_en" varchar,
	"contact_title_zh" varchar,
	"contact_title_en" varchar,
	"contact_description_zh" varchar,
	"contact_description_en" varchar,
	"contact_button_zh" varchar,
	"contact_button_en" varchar,
	"contact_href" varchar,
	"international_title" varchar,
	"international_text" varchar,
	"updated_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone
);

CREATE TABLE "home_page_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"cases_id" integer
);

CREATE TABLE "about_page_profile_zh" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"text" varchar NOT NULL
);

CREATE TABLE "about_page_profile_en" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"text" varchar NOT NULL
);

CREATE TABLE "about_page_capabilities" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"title_zh" varchar,
	"title_en" varchar,
	"text" varchar,
	"href" varchar,
	"link_zh" varchar,
	"link_en" varchar
);

CREATE TABLE "about_page_culture" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar,
	"text" varchar
);

CREATE TABLE "about_page_history" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"period" varchar,
	"text" varchar
);

CREATE TABLE "about_page_partners" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"name_zh" varchar,
	"name_en" varchar,
	"text" varchar
);

CREATE TABLE "about_page_honors" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar,
	"image_id" integer,
	"image_path" varchar
);

CREATE TABLE "about_page" (
	"id" serial PRIMARY KEY NOT NULL,
	"profile_image_id" integer,
	"profile_image_path" varchar,
	"profile_image_alt_zh" varchar,
	"profile_image_alt_en" varchar,
	"profile_heading_zh" varchar,
	"profile_heading_en" varchar,
	"core_title_zh" varchar,
	"core_title_en" varchar,
	"core_description_zh" varchar,
	"core_description_en" varchar,
	"culture_title_zh" varchar,
	"culture_title_en" varchar,
	"culture_description_zh" varchar,
	"culture_description_en" varchar,
	"history_title_zh" varchar,
	"history_title_en" varchar,
	"history_description_zh" varchar,
	"history_description_en" varchar,
	"partners_title_zh" varchar,
	"partners_title_en" varchar,
	"partners_description_zh" varchar,
	"partners_description_en" varchar,
	"qualification_partners_title_zh" varchar,
	"qualification_partners_title_en" varchar,
	"qualification_partners_description_zh" varchar,
	"qualification_partners_description_en" varchar,
	"honors_title_zh" varchar,
	"honors_title_en" varchar,
	"honors_description_zh" varchar,
	"honors_description_en" varchar,
	"honors_source_note_zh" varchar,
	"honors_source_note_en" varchar,
	"location_title_zh" varchar,
	"location_title_en" varchar,
	"location_note_zh" varchar,
	"location_note_en" varchar,
	"service_network_zh" varchar,
	"service_network_en" varchar,
	"service_network_note_zh" varchar,
	"service_network_note_en" varchar,
	"updated_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone
);

CREATE TABLE "research_page_directions" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"icon" "enum_research_page_directions_icon",
	"badge" varchar,
	"href" varchar,
	"title" varchar,
	"text" varchar
);

CREATE TABLE "research_page_process" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar,
	"text" varchar
);

CREATE TABLE "research_page" (
	"id" serial PRIMARY KEY NOT NULL,
	"directions_title_zh" varchar,
	"directions_title_en" varchar,
	"directions_description_zh" varchar,
	"directions_description_en" varchar,
	"focus_title_zh" varchar,
	"focus_title_en" varchar,
	"focus_text_zh" varchar,
	"focus_text_en" varchar,
	"focus_image_id" integer,
	"focus_image_path" varchar,
	"focus_image_alt_zh" varchar,
	"focus_image_alt_en" varchar,
	"focus_link_zh" varchar,
	"focus_link_en" varchar,
	"process_title_zh" varchar,
	"process_title_en" varchar,
	"process_description_zh" varchar,
	"process_description_en" varchar,
	"contact_title_zh" varchar,
	"contact_title_en" varchar,
	"contact_description_zh" varchar,
	"contact_description_en" varchar,
	"updated_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone
);

CREATE TABLE "support_page_cards" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar,
	"text" varchar,
	"href" varchar,
	"link" varchar
);

CREATE TABLE "support_page" (
	"id" serial PRIMARY KEY NOT NULL,
	"network_title_zh" varchar,
	"network_title_en" varchar,
	"network_description_zh" varchar,
	"network_description_en" varchar,
	"flow_image_id" integer,
	"flow_image_path" varchar,
	"flow_image_alt_zh" varchar,
	"flow_image_alt_en" varchar,
	"documents_title_zh" varchar,
	"documents_title_en" varchar,
	"documents_description_zh" varchar,
	"documents_description_en" varchar,
	"updated_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone
);

CREATE TABLE "legal_pages_terms_sections" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"heading" varchar NOT NULL,
	"text" varchar NOT NULL
);

CREATE TABLE "legal_pages_terms_sections_en" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"heading" varchar NOT NULL,
	"text" varchar NOT NULL
);

CREATE TABLE "legal_pages_privacy_sections" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"heading" varchar NOT NULL,
	"text" varchar NOT NULL
);

CREATE TABLE "legal_pages_privacy_sections_en" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"heading" varchar NOT NULL,
	"text" varchar NOT NULL
);

CREATE TABLE "legal_pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"terms_title" varchar,
	"terms_intro" varchar,
	"terms_effective" varchar,
	"terms_title_en" varchar,
	"terms_intro_en" varchar,
	"terms_effective_en" varchar,
	"updated_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone
);

ALTER TABLE "articles" ALTER COLUMN "category" SET DATA TYPE text;

ALTER TABLE "articles" ALTER COLUMN "category" SET DEFAULT 'company'::text;

DROP TYPE "public"."enum_articles_category";

CREATE TYPE "public"."enum_articles_category" AS ENUM('company', 'technology', 'industry');

ALTER TABLE "articles" ALTER COLUMN "category" SET DEFAULT 'company'::"public"."enum_articles_category";

ALTER TABLE "articles" ALTER COLUMN "category" SET DATA TYPE "public"."enum_articles_category" USING "category"::"public"."enum_articles_category";

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" SET DATA TYPE text;

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" SET DEFAULT 'company'::text;

DROP TYPE "public"."enum__articles_v_version_category";

CREATE TYPE "public"."enum__articles_v_version_category" AS ENUM('company', 'technology', 'industry');

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" SET DEFAULT 'company'::"public"."enum__articles_v_version_category";

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__articles_v_version_category" USING "version_category"::"public"."enum__articles_v_version_category";

UPDATE "home_highlights" SET "link_type" = 'custom' WHERE "link_type" = 'school';

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DATA TYPE text;

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DEFAULT 'custom'::text;

DROP TYPE "public"."enum_home_highlights_link_type";

CREATE TYPE "public"."enum_home_highlights_link_type" AS ENUM('solution', 'product', 'custom');

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DEFAULT 'custom'::"public"."enum_home_highlights_link_type";

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DATA TYPE "public"."enum_home_highlights_link_type" USING "link_type"::"public"."enum_home_highlights_link_type";

UPDATE "_home_highlights_v" SET "version_link_type" = 'custom' WHERE "version_link_type" = 'school';

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DATA TYPE text;

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DEFAULT 'custom'::text;

DROP TYPE "public"."enum__home_highlights_v_version_link_type";

CREATE TYPE "public"."enum__home_highlights_v_version_link_type" AS ENUM('solution', 'product', 'custom');

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DEFAULT 'custom'::"public"."enum__home_highlights_v_version_link_type";

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DATA TYPE "public"."enum__home_highlights_v_version_link_type" USING "version_link_type"::"public"."enum__home_highlights_v_version_link_type";

ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE text;

UPDATE "products" SET "category" = CASE WHEN "category" IS NULL THEN NULL WHEN "category"::text = 'digital-platforms' THEN 'walk' WHEN "category"::text = 'online-analysis' THEN 'estuary' WHEN "category"::text IN ('smart-terminals', 'spectroscopy') THEN 'in-situ' WHEN "category"::text IN ('rapid-testing', 'forensics', 'laboratory', 'consumables') THEN 'food-safety' WHEN "category"::text IN ('walk', 'in-situ', 'aquaculture', 'estuary', 'food-safety') THEN "category"::text ELSE 'in-situ' END;

DROP TYPE "public"."enum_products_category";

CREATE TYPE "public"."enum_products_category" AS ENUM('walk', 'in-situ', 'aquaculture', 'estuary', 'food-safety');

ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE "public"."enum_products_category" USING "category"::"public"."enum_products_category";

ALTER TABLE "_products_v" ALTER COLUMN "version_category" SET DATA TYPE text;

UPDATE "_products_v" SET "version_category" = CASE WHEN "version_category" IS NULL THEN NULL WHEN "version_category"::text = 'digital-platforms' THEN 'walk' WHEN "version_category"::text = 'online-analysis' THEN 'estuary' WHEN "version_category"::text IN ('smart-terminals', 'spectroscopy') THEN 'in-situ' WHEN "version_category"::text IN ('rapid-testing', 'forensics', 'laboratory', 'consumables') THEN 'food-safety' WHEN "version_category"::text IN ('walk', 'in-situ', 'aquaculture', 'estuary', 'food-safety') THEN "version_category"::text ELSE 'in-situ' END;

DROP TYPE "public"."enum__products_v_version_category";

CREATE TYPE "public"."enum__products_v_version_category" AS ENUM('walk', 'in-situ', 'aquaculture', 'estuary', 'food-safety');

ALTER TABLE "_products_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__products_v_version_category" USING "version_category"::"public"."enum__products_v_version_category";

ALTER TABLE "articles" ALTER COLUMN "sort_order" SET DEFAULT 100;

ALTER TABLE "articles" ALTER COLUMN "review_note" SET DATA TYPE varchar;

ALTER TABLE "articles" ALTER COLUMN "publish_attempts" SET DEFAULT 0;

ALTER TABLE "_articles_v" ALTER COLUMN "version_sort_order" SET DEFAULT 100;

ALTER TABLE "_articles_v" ALTER COLUMN "version_review_note" SET DATA TYPE varchar;

ALTER TABLE "_articles_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT 0;

ALTER TABLE "cases" ALTER COLUMN "sort_order" SET DEFAULT 100;

ALTER TABLE "cases" ALTER COLUMN "review_note" SET DATA TYPE varchar;

ALTER TABLE "cases" ALTER COLUMN "publish_attempts" SET DEFAULT 0;

ALTER TABLE "_cases_v" ALTER COLUMN "version_sort_order" SET DEFAULT 100;

ALTER TABLE "_cases_v" ALTER COLUMN "version_review_note" SET DATA TYPE varchar;

ALTER TABLE "_cases_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT 0;

ALTER TABLE "home_highlights" ALTER COLUMN "sort_order" SET DEFAULT 100;

ALTER TABLE "home_highlights" ALTER COLUMN "publish_attempts" SET DEFAULT 0;

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_sort_order" SET DEFAULT 100;

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT 0;

ALTER TABLE "inquiries" ALTER COLUMN "notification_attempts" SET DEFAULT 0;

ALTER TABLE "inquiries" ALTER COLUMN "reminder_attempts" SET DEFAULT 0;

ALTER TABLE "media" ALTER COLUMN "rights" SET DEFAULT '公司自有或已确认可用于官网展示的素材';

ALTER TABLE "products" ALTER COLUMN "sort_order" SET DEFAULT 100;

ALTER TABLE "products" ALTER COLUMN "review_note" SET DATA TYPE varchar;

ALTER TABLE "products" ALTER COLUMN "publish_attempts" SET DEFAULT 0;

UPDATE "products" SET "product_kind" = NULL WHERE "product_kind" IS NOT NULL AND "product_kind"::text NOT IN ('hardware', 'software', 'service');

ALTER TABLE "products" ALTER COLUMN "product_kind" SET DATA TYPE "public"."enum_products_product_kind" USING "product_kind"::"public"."enum_products_product_kind";

ALTER TABLE "_products_v" ALTER COLUMN "version_sort_order" SET DEFAULT 100;

ALTER TABLE "_products_v" ALTER COLUMN "version_review_note" SET DATA TYPE varchar;

ALTER TABLE "_products_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT 0;

UPDATE "_products_v" SET "version_product_kind" = NULL WHERE "version_product_kind" IS NOT NULL AND "version_product_kind"::text NOT IN ('hardware', 'software', 'service');

ALTER TABLE "_products_v" ALTER COLUMN "version_product_kind" SET DATA TYPE "public"."enum__products_v_version_product_kind" USING "version_product_kind"::"public"."enum__products_v_version_product_kind";

ALTER TABLE "resources" ALTER COLUMN "sort_order" SET DEFAULT 100;

ALTER TABLE "resources" ALTER COLUMN "review_note" SET DATA TYPE varchar;

ALTER TABLE "resources" ALTER COLUMN "publish_attempts" SET DEFAULT 0;

ALTER TABLE "_resources_v" ALTER COLUMN "version_sort_order" SET DEFAULT 100;

ALTER TABLE "_resources_v" ALTER COLUMN "version_review_note" SET DATA TYPE varchar;

ALTER TABLE "_resources_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT 0;

ALTER TABLE "site_settings" ALTER COLUMN "company_name" SET DEFAULT '厦门斯坦道科学仪器股份有限公司';

ALTER TABLE "site_settings" ALTER COLUMN "phone" SET DEFAULT '400-855-8955';

ALTER TABLE "site_settings" ALTER COLUMN "email" SET DEFAULT '';

ALTER TABLE "site_settings" ALTER COLUMN "email" DROP NOT NULL;

ALTER TABLE "site_settings" ALTER COLUMN "address" SET DEFAULT '厦门市思明区软件园二期望海路23号';

ALTER TABLE "site_settings" ALTER COLUMN "lab_address" SET DEFAULT '';

ALTER TABLE "site_settings" ALTER COLUMN "icp" SET DEFAULT '闽ICP备05026503号-1';

ALTER TABLE "site_settings" ALTER COLUMN "security_registration" SET DEFAULT '';

ALTER TABLE "solutions" ALTER COLUMN "sort_order" SET DEFAULT 100;

ALTER TABLE "solutions" ALTER COLUMN "review_note" SET DATA TYPE varchar;

ALTER TABLE "solutions" ALTER COLUMN "publish_attempts" SET DEFAULT 0;

ALTER TABLE "_solutions_v" ALTER COLUMN "version_sort_order" SET DEFAULT 100;

ALTER TABLE "_solutions_v" ALTER COLUMN "version_review_note" SET DATA TYPE varchar;

ALTER TABLE "_solutions_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT 0;

ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'admin';

ALTER TABLE "users" ALTER COLUMN "login_attempts" SET DEFAULT 0;

ALTER TABLE "articles" ADD COLUMN "content_html" varchar;

ALTER TABLE "_articles_v" ADD COLUMN "version_content_html" varchar;

ALTER TABLE "cases" ADD COLUMN "group_slug" "enum_cases_group_slug" DEFAULT 'ocean';

ALTER TABLE "cases" ADD COLUMN "date" varchar;

ALTER TABLE "cases" ADD COLUMN "content_html" varchar;

ALTER TABLE "_cases_v" ADD COLUMN "version_group_slug" "enum__cases_v_version_group_slug" DEFAULT 'ocean';

ALTER TABLE "_cases_v" ADD COLUMN "version_date" varchar;

ALTER TABLE "_cases_v" ADD COLUMN "version_content_html" varchar;

ALTER TABLE "home_highlights" ADD COLUMN "mobile_image_id" integer;

ALTER TABLE "home_highlights" ADD COLUMN "mobile_image_path" varchar;

ALTER TABLE "_home_highlights_v" ADD COLUMN "version_mobile_image_id" integer;

ALTER TABLE "_home_highlights_v" ADD COLUMN "version_mobile_image_path" varchar;

ALTER TABLE "products" ADD COLUMN "price" varchar;

ALTER TABLE "products" ADD COLUMN "subcategory" "enum_products_subcategory";

ALTER TABLE "products" ADD COLUMN "intro_html" varchar;

ALTER TABLE "products" ADD COLUMN "content_html" varchar;

ALTER TABLE "_products_v" ADD COLUMN "version_price" varchar;

ALTER TABLE "_products_v" ADD COLUMN "version_subcategory" "enum__products_v_version_subcategory";

ALTER TABLE "_products_v" ADD COLUMN "version_intro_html" varchar;

ALTER TABLE "_products_v" ADD COLUMN "version_content_html" varchar;

ALTER TABLE "resources" ADD COLUMN "file_url" varchar;

ALTER TABLE "resources" ADD COLUMN "file_label" varchar;

ALTER TABLE "resources" ADD COLUMN "file_size" varchar;

ALTER TABLE "_resources_v" ADD COLUMN "version_file_url" varchar;

ALTER TABLE "_resources_v" ADD COLUMN "version_file_label" varchar;

ALTER TABLE "_resources_v" ADD COLUMN "version_file_size" varchar;

ALTER TABLE "site_settings" ADD COLUMN "partner_name" varchar DEFAULT '厦门转识成智海洋科技有限公司';

ALTER TABLE "site_settings" ADD COLUMN "sales_phone" varchar DEFAULT '18655409318';

ALTER TABLE "site_settings" ADD COLUMN "fax" varchar DEFAULT '0592-3921198';

ALTER TABLE "solutions" ADD COLUMN "group_slug" "enum_solutions_group_slug" DEFAULT 'ocean';

ALTER TABLE "solutions" ADD COLUMN "content_html" varchar;

ALTER TABLE "_solutions_v" ADD COLUMN "version_group_slug" "enum__solutions_v_version_group_slug" DEFAULT 'ocean';

ALTER TABLE "_solutions_v" ADD COLUMN "version_content_html" varchar;

ALTER TABLE "products_gallery" ADD CONSTRAINT "products_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "products_gallery" ADD CONSTRAINT "products_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "_products_v_version_gallery" ADD CONSTRAINT "_products_v_version_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "_products_v_version_gallery" ADD CONSTRAINT "_products_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "solutions_gallery" ADD CONSTRAINT "solutions_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "solutions_gallery" ADD CONSTRAINT "solutions_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."solutions"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "_solutions_v_version_gallery" ADD CONSTRAINT "_solutions_v_version_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "_solutions_v_version_gallery" ADD CONSTRAINT "_solutions_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_solutions_v"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "resources_images" ADD CONSTRAINT "resources_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "resources_images" ADD CONSTRAINT "resources_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."resources"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "_resources_v_version_images" ADD CONSTRAINT "_resources_v_version_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "_resources_v_version_images" ADD CONSTRAINT "_resources_v_version_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_resources_v"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "home_page_milestones" ADD CONSTRAINT "home_page_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "home_page_strengths" ADD CONSTRAINT "home_page_strengths_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "home_page_credentials" ADD CONSTRAINT "home_page_credentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "home_page" ADD CONSTRAINT "home_page_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "home_page" ADD CONSTRAINT "home_page_qr_image_id_media_id_fk" FOREIGN KEY ("qr_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_cases_fk" FOREIGN KEY ("cases_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_profile_zh" ADD CONSTRAINT "about_page_profile_zh_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_profile_en" ADD CONSTRAINT "about_page_profile_en_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_capabilities" ADD CONSTRAINT "about_page_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_culture" ADD CONSTRAINT "about_page_culture_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_history" ADD CONSTRAINT "about_page_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_partners" ADD CONSTRAINT "about_page_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page_honors" ADD CONSTRAINT "about_page_honors_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "about_page_honors" ADD CONSTRAINT "about_page_honors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "about_page" ADD CONSTRAINT "about_page_profile_image_id_media_id_fk" FOREIGN KEY ("profile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "research_page_directions" ADD CONSTRAINT "research_page_directions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."research_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "research_page_process" ADD CONSTRAINT "research_page_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."research_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "research_page" ADD CONSTRAINT "research_page_focus_image_id_media_id_fk" FOREIGN KEY ("focus_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "support_page_cards" ADD CONSTRAINT "support_page_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."support_page"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "support_page" ADD CONSTRAINT "support_page_flow_image_id_media_id_fk" FOREIGN KEY ("flow_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "legal_pages_terms_sections" ADD CONSTRAINT "legal_pages_terms_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "legal_pages_terms_sections_en" ADD CONSTRAINT "legal_pages_terms_sections_en_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "legal_pages_privacy_sections" ADD CONSTRAINT "legal_pages_privacy_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "legal_pages_privacy_sections_en" ADD CONSTRAINT "legal_pages_privacy_sections_en_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;

CREATE INDEX "products_gallery_order_idx" ON "products_gallery" USING btree ("_order");

CREATE INDEX "products_gallery_parent_id_idx" ON "products_gallery" USING btree ("_parent_id");

CREATE INDEX "products_gallery_image_idx" ON "products_gallery" USING btree ("image_id");

CREATE INDEX "_products_v_version_gallery_order_idx" ON "_products_v_version_gallery" USING btree ("_order");

CREATE INDEX "_products_v_version_gallery_parent_id_idx" ON "_products_v_version_gallery" USING btree ("_parent_id");

CREATE INDEX "_products_v_version_gallery_image_idx" ON "_products_v_version_gallery" USING btree ("image_id");

CREATE INDEX "solutions_gallery_order_idx" ON "solutions_gallery" USING btree ("_order");

CREATE INDEX "solutions_gallery_parent_id_idx" ON "solutions_gallery" USING btree ("_parent_id");

CREATE INDEX "solutions_gallery_image_idx" ON "solutions_gallery" USING btree ("image_id");

CREATE INDEX "_solutions_v_version_gallery_order_idx" ON "_solutions_v_version_gallery" USING btree ("_order");

CREATE INDEX "_solutions_v_version_gallery_parent_id_idx" ON "_solutions_v_version_gallery" USING btree ("_parent_id");

CREATE INDEX "_solutions_v_version_gallery_image_idx" ON "_solutions_v_version_gallery" USING btree ("image_id");

CREATE INDEX "resources_images_order_idx" ON "resources_images" USING btree ("_order");

CREATE INDEX "resources_images_parent_id_idx" ON "resources_images" USING btree ("_parent_id");

CREATE INDEX "resources_images_image_idx" ON "resources_images" USING btree ("image_id");

CREATE INDEX "_resources_v_version_images_order_idx" ON "_resources_v_version_images" USING btree ("_order");

CREATE INDEX "_resources_v_version_images_parent_id_idx" ON "_resources_v_version_images" USING btree ("_parent_id");

CREATE INDEX "_resources_v_version_images_image_idx" ON "_resources_v_version_images" USING btree ("image_id");

CREATE INDEX "home_page_milestones_order_idx" ON "home_page_milestones" USING btree ("_order");

CREATE INDEX "home_page_milestones_parent_id_idx" ON "home_page_milestones" USING btree ("_parent_id");

CREATE INDEX "home_page_strengths_order_idx" ON "home_page_strengths" USING btree ("_order");

CREATE INDEX "home_page_strengths_parent_id_idx" ON "home_page_strengths" USING btree ("_parent_id");

CREATE INDEX "home_page_credentials_order_idx" ON "home_page_credentials" USING btree ("_order");

CREATE INDEX "home_page_credentials_parent_id_idx" ON "home_page_credentials" USING btree ("_parent_id");

CREATE INDEX "home_page_hero_image_idx" ON "home_page" USING btree ("hero_image_id");

CREATE INDEX "home_page_about_image_idx" ON "home_page" USING btree ("about_image_id");

CREATE INDEX "home_page_qr_image_idx" ON "home_page" USING btree ("qr_image_id");

CREATE INDEX "home_page_rels_order_idx" ON "home_page_rels" USING btree ("order");

CREATE INDEX "home_page_rels_parent_idx" ON "home_page_rels" USING btree ("parent_id");

CREATE INDEX "home_page_rels_path_idx" ON "home_page_rels" USING btree ("path");

CREATE INDEX "home_page_rels_cases_id_idx" ON "home_page_rels" USING btree ("cases_id");

CREATE INDEX "about_page_profile_zh_order_idx" ON "about_page_profile_zh" USING btree ("_order");

CREATE INDEX "about_page_profile_zh_parent_id_idx" ON "about_page_profile_zh" USING btree ("_parent_id");

CREATE INDEX "about_page_profile_en_order_idx" ON "about_page_profile_en" USING btree ("_order");

CREATE INDEX "about_page_profile_en_parent_id_idx" ON "about_page_profile_en" USING btree ("_parent_id");

CREATE INDEX "about_page_capabilities_order_idx" ON "about_page_capabilities" USING btree ("_order");

CREATE INDEX "about_page_capabilities_parent_id_idx" ON "about_page_capabilities" USING btree ("_parent_id");

CREATE INDEX "about_page_culture_order_idx" ON "about_page_culture" USING btree ("_order");

CREATE INDEX "about_page_culture_parent_id_idx" ON "about_page_culture" USING btree ("_parent_id");

CREATE INDEX "about_page_history_order_idx" ON "about_page_history" USING btree ("_order");

CREATE INDEX "about_page_history_parent_id_idx" ON "about_page_history" USING btree ("_parent_id");

CREATE INDEX "about_page_partners_order_idx" ON "about_page_partners" USING btree ("_order");

CREATE INDEX "about_page_partners_parent_id_idx" ON "about_page_partners" USING btree ("_parent_id");

CREATE INDEX "about_page_honors_order_idx" ON "about_page_honors" USING btree ("_order");

CREATE INDEX "about_page_honors_parent_id_idx" ON "about_page_honors" USING btree ("_parent_id");

CREATE INDEX "about_page_honors_image_idx" ON "about_page_honors" USING btree ("image_id");

CREATE INDEX "about_page_profile_image_idx" ON "about_page" USING btree ("profile_image_id");

CREATE INDEX "research_page_directions_order_idx" ON "research_page_directions" USING btree ("_order");

CREATE INDEX "research_page_directions_parent_id_idx" ON "research_page_directions" USING btree ("_parent_id");

CREATE INDEX "research_page_process_order_idx" ON "research_page_process" USING btree ("_order");

CREATE INDEX "research_page_process_parent_id_idx" ON "research_page_process" USING btree ("_parent_id");

CREATE INDEX "research_page_focus_image_idx" ON "research_page" USING btree ("focus_image_id");

CREATE INDEX "support_page_cards_order_idx" ON "support_page_cards" USING btree ("_order");

CREATE INDEX "support_page_cards_parent_id_idx" ON "support_page_cards" USING btree ("_parent_id");

CREATE INDEX "support_page_flow_image_idx" ON "support_page" USING btree ("flow_image_id");

CREATE INDEX "legal_pages_terms_sections_order_idx" ON "legal_pages_terms_sections" USING btree ("_order");

CREATE INDEX "legal_pages_terms_sections_parent_id_idx" ON "legal_pages_terms_sections" USING btree ("_parent_id");

CREATE INDEX "legal_pages_terms_sections_en_order_idx" ON "legal_pages_terms_sections_en" USING btree ("_order");

CREATE INDEX "legal_pages_terms_sections_en_parent_id_idx" ON "legal_pages_terms_sections_en" USING btree ("_parent_id");

CREATE INDEX "legal_pages_privacy_sections_order_idx" ON "legal_pages_privacy_sections" USING btree ("_order");

CREATE INDEX "legal_pages_privacy_sections_parent_id_idx" ON "legal_pages_privacy_sections" USING btree ("_parent_id");

CREATE INDEX "legal_pages_privacy_sections_en_order_idx" ON "legal_pages_privacy_sections_en" USING btree ("_order");

CREATE INDEX "legal_pages_privacy_sections_en_parent_id_idx" ON "legal_pages_privacy_sections_en" USING btree ("_parent_id");

ALTER TABLE "home_highlights" ADD CONSTRAINT "home_highlights_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "_home_highlights_v" ADD CONSTRAINT "_home_highlights_v_version_mobile_image_id_media_id_fk" FOREIGN KEY ("version_mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

ALTER INDEX "articles_reviewed_by_id_idx" RENAME TO "articles_reviewed_by_idx";

ALTER INDEX "articles_last_edited_by_id_idx" RENAME TO "articles_last_edited_by_idx";

ALTER INDEX "_articles_v_version_reviewed_by_id_idx" RENAME TO "_articles_v_version_version_reviewed_by_idx";

ALTER INDEX "_articles_v_version_last_edited_by_id_idx" RENAME TO "_articles_v_version_version_last_edited_by_idx";

ALTER INDEX "_articles_v_version_deleted_at_idx" RENAME TO "_articles_v_version_version_deleted_at_idx";

ALTER INDEX "cases_reviewed_by_id_idx" RENAME TO "cases_reviewed_by_idx";

ALTER INDEX "cases_last_edited_by_id_idx" RENAME TO "cases_last_edited_by_idx";

ALTER INDEX "_cases_v_version_reviewed_by_id_idx" RENAME TO "_cases_v_version_version_reviewed_by_idx";

ALTER INDEX "_cases_v_version_last_edited_by_id_idx" RENAME TO "_cases_v_version_version_last_edited_by_idx";

ALTER INDEX "_cases_v_version_deleted_at_idx" RENAME TO "_cases_v_version_version_deleted_at_idx";

CREATE INDEX "home_highlights_mobile_image_idx" ON "home_highlights" USING btree ("mobile_image_id");

CREATE INDEX "_home_highlights_v_version_version_mobile_image_idx" ON "_home_highlights_v" USING btree ("version_mobile_image_id");

CREATE INDEX "inquiries_mode_idx" ON "inquiries" USING btree ("mode");

ALTER INDEX "products_reviewed_by_id_idx" RENAME TO "products_reviewed_by_idx";

ALTER INDEX "products_last_edited_by_id_idx" RENAME TO "products_last_edited_by_idx";

ALTER INDEX "_products_v_version_reviewed_by_id_idx" RENAME TO "_products_v_version_version_reviewed_by_idx";

ALTER INDEX "_products_v_version_last_edited_by_id_idx" RENAME TO "_products_v_version_version_last_edited_by_idx";

ALTER INDEX "_products_v_version_deleted_at_idx" RENAME TO "_products_v_version_version_deleted_at_idx";

ALTER INDEX "resources_reviewed_by_id_idx" RENAME TO "resources_reviewed_by_idx";

ALTER INDEX "resources_last_edited_by_id_idx" RENAME TO "resources_last_edited_by_idx";

ALTER INDEX "_resources_v_version_reviewed_by_id_idx" RENAME TO "_resources_v_version_version_reviewed_by_idx";

ALTER INDEX "_resources_v_version_last_edited_by_id_idx" RENAME TO "_resources_v_version_version_last_edited_by_idx";

ALTER INDEX "_resources_v_version_deleted_at_idx" RENAME TO "_resources_v_version_version_deleted_at_idx";

ALTER INDEX "solutions_reviewed_by_id_idx" RENAME TO "solutions_reviewed_by_idx";

ALTER INDEX "solutions_last_edited_by_id_idx" RENAME TO "solutions_last_edited_by_idx";

ALTER INDEX "_solutions_v_version_reviewed_by_id_idx" RENAME TO "_solutions_v_version_version_reviewed_by_idx";

ALTER INDEX "_solutions_v_version_last_edited_by_id_idx" RENAME TO "_solutions_v_version_version_last_edited_by_idx";

ALTER INDEX "_solutions_v_version_deleted_at_idx" RENAME TO "_solutions_v_version_version_deleted_at_idx";

ALTER TABLE "home_highlights" DROP COLUMN "school_intro";

ALTER TABLE "home_highlights" DROP COLUMN "school_intro_en";

ALTER TABLE "_home_highlights_v" DROP COLUMN "version_school_intro";

ALTER TABLE "_home_highlights_v" DROP COLUMN "version_school_intro_en";
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
ALTER TABLE "home_highlights" ALTER COLUMN "link_type" DROP DEFAULT;

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" DROP DEFAULT;

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DATA TYPE text;

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DATA TYPE text;

DROP TYPE "public"."enum_home_highlights_link_type";

DROP TYPE "public"."enum__home_highlights_v_version_link_type";

CREATE TYPE "public"."enum_home_highlights_link_type" AS ENUM('school', 'solution', 'product', 'custom');

CREATE TYPE "public"."enum__home_highlights_v_version_link_type" AS ENUM('school', 'solution', 'product', 'custom');

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DATA TYPE "public"."enum_home_highlights_link_type" USING "link_type"::"public"."enum_home_highlights_link_type";

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DATA TYPE "public"."enum__home_highlights_v_version_link_type" USING "version_link_type"::"public"."enum__home_highlights_v_version_link_type";

ALTER TABLE "home_highlights" ALTER COLUMN "link_type" SET DEFAULT 'school'::"public"."enum_home_highlights_link_type";

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_link_type" SET DEFAULT 'school'::"public"."enum__home_highlights_v_version_link_type";

ALTER TABLE "products_gallery" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "_products_v_version_gallery" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "solutions_gallery" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "_solutions_v_version_gallery" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "resources_images" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "_resources_v_version_images" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "home_page_milestones" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "home_page_strengths" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "home_page_credentials" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "home_page" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "home_page_rels" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_profile_zh" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_profile_en" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_capabilities" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_culture" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_history" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_partners" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page_honors" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "about_page" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "research_page_directions" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "research_page_process" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "research_page" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "support_page_cards" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "support_page" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "legal_pages_terms_sections" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "legal_pages_terms_sections_en" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "legal_pages_privacy_sections" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "legal_pages_privacy_sections_en" DISABLE ROW LEVEL SECURITY;

ALTER TABLE "legal_pages" DISABLE ROW LEVEL SECURITY;

DROP TABLE "products_gallery" CASCADE;

DROP TABLE "_products_v_version_gallery" CASCADE;

DROP TABLE "solutions_gallery" CASCADE;

DROP TABLE "_solutions_v_version_gallery" CASCADE;

DROP TABLE "resources_images" CASCADE;

DROP TABLE "_resources_v_version_images" CASCADE;

DROP TABLE "home_page_milestones" CASCADE;

DROP TABLE "home_page_strengths" CASCADE;

DROP TABLE "home_page_credentials" CASCADE;

DROP TABLE "home_page" CASCADE;

DROP TABLE "home_page_rels" CASCADE;

DROP TABLE "about_page_profile_zh" CASCADE;

DROP TABLE "about_page_profile_en" CASCADE;

DROP TABLE "about_page_capabilities" CASCADE;

DROP TABLE "about_page_culture" CASCADE;

DROP TABLE "about_page_history" CASCADE;

DROP TABLE "about_page_partners" CASCADE;

DROP TABLE "about_page_honors" CASCADE;

DROP TABLE "about_page" CASCADE;

DROP TABLE "research_page_directions" CASCADE;

DROP TABLE "research_page_process" CASCADE;

DROP TABLE "research_page" CASCADE;

DROP TABLE "support_page_cards" CASCADE;

DROP TABLE "support_page" CASCADE;

DROP TABLE "legal_pages_terms_sections" CASCADE;

DROP TABLE "legal_pages_terms_sections_en" CASCADE;

DROP TABLE "legal_pages_privacy_sections" CASCADE;

DROP TABLE "legal_pages_privacy_sections_en" CASCADE;

DROP TABLE "legal_pages" CASCADE;

ALTER TABLE "home_highlights" DROP CONSTRAINT "home_highlights_mobile_image_id_media_id_fk";

ALTER TABLE "_home_highlights_v" DROP CONSTRAINT "_home_highlights_v_version_mobile_image_id_media_id_fk";

ALTER TABLE "articles" ALTER COLUMN "category" SET DATA TYPE text;

ALTER TABLE "articles" ALTER COLUMN "category" DROP DEFAULT;

DROP TYPE "public"."enum_articles_category";

CREATE TYPE "public"."enum_articles_category" AS ENUM('technology', 'company', 'industry');

ALTER TABLE "articles" ALTER COLUMN "category" SET DATA TYPE "public"."enum_articles_category" USING "category"::"public"."enum_articles_category";

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" SET DATA TYPE text;

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" DROP DEFAULT;

DROP TYPE "public"."enum__articles_v_version_category";

CREATE TYPE "public"."enum__articles_v_version_category" AS ENUM('technology', 'company', 'industry');

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__articles_v_version_category" USING "version_category"::"public"."enum__articles_v_version_category";

ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE text;

UPDATE "products" SET "category" = CASE WHEN "category" IS NULL THEN NULL WHEN "category"::text = 'walk' THEN 'digital-platforms' WHEN "category"::text = 'in-situ' THEN 'laboratory' WHEN "category"::text = 'aquaculture' THEN 'online-analysis' WHEN "category"::text = 'estuary' THEN 'online-analysis' WHEN "category"::text = 'food-safety' THEN 'rapid-testing' WHEN "category"::text IN ('digital-platforms', 'rapid-testing', 'online-analysis', 'spectroscopy', 'laboratory', 'forensics', 'smart-terminals', 'consumables') THEN "category"::text ELSE 'rapid-testing' END;

DROP TYPE "public"."enum_products_category";

CREATE TYPE "public"."enum_products_category" AS ENUM('digital-platforms', 'rapid-testing', 'online-analysis', 'spectroscopy', 'laboratory', 'forensics', 'smart-terminals', 'consumables');

ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE "public"."enum_products_category" USING "category"::"public"."enum_products_category";

ALTER TABLE "_products_v" ALTER COLUMN "version_category" SET DATA TYPE text;

UPDATE "_products_v" SET "version_category" = CASE WHEN "version_category" IS NULL THEN NULL WHEN "version_category"::text = 'walk' THEN 'digital-platforms' WHEN "version_category"::text = 'in-situ' THEN 'laboratory' WHEN "version_category"::text = 'aquaculture' THEN 'online-analysis' WHEN "version_category"::text = 'estuary' THEN 'online-analysis' WHEN "version_category"::text = 'food-safety' THEN 'rapid-testing' WHEN "version_category"::text IN ('digital-platforms', 'rapid-testing', 'online-analysis', 'spectroscopy', 'laboratory', 'forensics', 'smart-terminals', 'consumables') THEN "version_category"::text ELSE 'rapid-testing' END;

DROP TYPE "public"."enum__products_v_version_category";

CREATE TYPE "public"."enum__products_v_version_category" AS ENUM('digital-platforms', 'rapid-testing', 'online-analysis', 'spectroscopy', 'laboratory', 'forensics', 'smart-terminals', 'consumables');

ALTER TABLE "_products_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__products_v_version_category" USING "version_category"::"public"."enum__products_v_version_category";

ALTER INDEX "articles_reviewed_by_idx" RENAME TO "articles_reviewed_by_id_idx";

ALTER INDEX "articles_last_edited_by_idx" RENAME TO "articles_last_edited_by_id_idx";

ALTER INDEX "_articles_v_version_version_reviewed_by_idx" RENAME TO "_articles_v_version_reviewed_by_id_idx";

ALTER INDEX "_articles_v_version_version_last_edited_by_idx" RENAME TO "_articles_v_version_last_edited_by_id_idx";

ALTER INDEX "_articles_v_version_version_deleted_at_idx" RENAME TO "_articles_v_version_deleted_at_idx";

ALTER INDEX "products_reviewed_by_idx" RENAME TO "products_reviewed_by_id_idx";

ALTER INDEX "products_last_edited_by_idx" RENAME TO "products_last_edited_by_id_idx";

ALTER INDEX "_products_v_version_version_reviewed_by_idx" RENAME TO "_products_v_version_reviewed_by_id_idx";

ALTER INDEX "_products_v_version_version_last_edited_by_idx" RENAME TO "_products_v_version_last_edited_by_id_idx";

ALTER INDEX "_products_v_version_version_deleted_at_idx" RENAME TO "_products_v_version_deleted_at_idx";

ALTER INDEX "solutions_reviewed_by_idx" RENAME TO "solutions_reviewed_by_id_idx";

ALTER INDEX "solutions_last_edited_by_idx" RENAME TO "solutions_last_edited_by_id_idx";

ALTER INDEX "_solutions_v_version_version_reviewed_by_idx" RENAME TO "_solutions_v_version_reviewed_by_id_idx";

ALTER INDEX "_solutions_v_version_version_last_edited_by_idx" RENAME TO "_solutions_v_version_last_edited_by_id_idx";

ALTER INDEX "_solutions_v_version_version_deleted_at_idx" RENAME TO "_solutions_v_version_deleted_at_idx";

ALTER INDEX "cases_reviewed_by_idx" RENAME TO "cases_reviewed_by_id_idx";

ALTER INDEX "cases_last_edited_by_idx" RENAME TO "cases_last_edited_by_id_idx";

ALTER INDEX "_cases_v_version_version_reviewed_by_idx" RENAME TO "_cases_v_version_reviewed_by_id_idx";

ALTER INDEX "_cases_v_version_version_last_edited_by_idx" RENAME TO "_cases_v_version_last_edited_by_id_idx";

ALTER INDEX "_cases_v_version_version_deleted_at_idx" RENAME TO "_cases_v_version_deleted_at_idx";

DROP INDEX "home_highlights_mobile_image_idx";

DROP INDEX "_home_highlights_v_version_version_mobile_image_idx";

ALTER INDEX "resources_reviewed_by_idx" RENAME TO "resources_reviewed_by_id_idx";

ALTER INDEX "resources_last_edited_by_idx" RENAME TO "resources_last_edited_by_id_idx";

ALTER INDEX "_resources_v_version_version_reviewed_by_idx" RENAME TO "_resources_v_version_reviewed_by_id_idx";

ALTER INDEX "_resources_v_version_version_last_edited_by_idx" RENAME TO "_resources_v_version_last_edited_by_id_idx";

ALTER INDEX "_resources_v_version_version_deleted_at_idx" RENAME TO "_resources_v_version_deleted_at_idx";

DROP INDEX "inquiries_mode_idx";

ALTER TABLE "articles" ALTER COLUMN "review_note" SET DATA TYPE text;

ALTER TABLE "articles" ALTER COLUMN "sort_order" SET DEFAULT '100';

ALTER TABLE "articles" ALTER COLUMN "publish_attempts" SET DEFAULT '0';

ALTER TABLE "articles" ALTER COLUMN "category" DROP DEFAULT;

ALTER TABLE "_articles_v" ALTER COLUMN "version_review_note" SET DATA TYPE text;

ALTER TABLE "_articles_v" ALTER COLUMN "version_sort_order" SET DEFAULT '100';

ALTER TABLE "_articles_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT '0';

ALTER TABLE "_articles_v" ALTER COLUMN "version_category" DROP DEFAULT;

ALTER TABLE "products" ALTER COLUMN "review_note" SET DATA TYPE text;

ALTER TABLE "products" ALTER COLUMN "sort_order" SET DEFAULT '100';

ALTER TABLE "products" ALTER COLUMN "publish_attempts" SET DEFAULT '0';

ALTER TABLE "products" ALTER COLUMN "product_kind" SET DATA TYPE varchar;

ALTER TABLE "_products_v" ALTER COLUMN "version_review_note" SET DATA TYPE text;

ALTER TABLE "_products_v" ALTER COLUMN "version_sort_order" SET DEFAULT '100';

ALTER TABLE "_products_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT '0';

ALTER TABLE "_products_v" ALTER COLUMN "version_product_kind" SET DATA TYPE varchar;

ALTER TABLE "solutions" ALTER COLUMN "review_note" SET DATA TYPE text;

ALTER TABLE "solutions" ALTER COLUMN "sort_order" SET DEFAULT '100';

ALTER TABLE "solutions" ALTER COLUMN "publish_attempts" SET DEFAULT '0';

ALTER TABLE "_solutions_v" ALTER COLUMN "version_review_note" SET DATA TYPE text;

ALTER TABLE "_solutions_v" ALTER COLUMN "version_sort_order" SET DEFAULT '100';

ALTER TABLE "_solutions_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT '0';

ALTER TABLE "cases" ALTER COLUMN "review_note" SET DATA TYPE text;

ALTER TABLE "cases" ALTER COLUMN "sort_order" SET DEFAULT '100';

ALTER TABLE "cases" ALTER COLUMN "publish_attempts" SET DEFAULT '0';

ALTER TABLE "_cases_v" ALTER COLUMN "version_review_note" SET DATA TYPE text;

ALTER TABLE "_cases_v" ALTER COLUMN "version_sort_order" SET DEFAULT '100';

ALTER TABLE "_cases_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT '0';

ALTER TABLE "home_highlights" ALTER COLUMN "sort_order" SET DEFAULT '100';

ALTER TABLE "home_highlights" ALTER COLUMN "publish_attempts" SET DEFAULT '0';

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_sort_order" SET DEFAULT '100';

ALTER TABLE "_home_highlights_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT '0';

ALTER TABLE "resources" ALTER COLUMN "review_note" SET DATA TYPE text;

ALTER TABLE "resources" ALTER COLUMN "sort_order" SET DEFAULT '100';

ALTER TABLE "resources" ALTER COLUMN "publish_attempts" SET DEFAULT '0';

ALTER TABLE "_resources_v" ALTER COLUMN "version_review_note" SET DATA TYPE text;

ALTER TABLE "_resources_v" ALTER COLUMN "version_sort_order" SET DEFAULT '100';

ALTER TABLE "_resources_v" ALTER COLUMN "version_publish_attempts" SET DEFAULT '0';

ALTER TABLE "media" ALTER COLUMN "rights" DROP DEFAULT;

ALTER TABLE "inquiries" ALTER COLUMN "reminder_attempts" SET DEFAULT '0';

ALTER TABLE "inquiries" ALTER COLUMN "notification_attempts" SET DEFAULT '0';

ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'editor';

ALTER TABLE "users" ALTER COLUMN "login_attempts" SET DEFAULT '0';

ALTER TABLE "site_settings" ALTER COLUMN "company_name" SET DEFAULT '厦门中合众科技有限公司';

ALTER TABLE "site_settings" ALTER COLUMN "phone" SET DEFAULT '0592-2112990';

ALTER TABLE "site_settings" ALTER COLUMN "email" SET DEFAULT 'info@zhz-tech.com';

ALTER TABLE "site_settings" ALTER COLUMN "email" SET NOT NULL;

ALTER TABLE "site_settings" ALTER COLUMN "address" SET DEFAULT '厦门市集美大道1300号创新大厦22层';

ALTER TABLE "site_settings" ALTER COLUMN "lab_address" SET DEFAULT '中国科学院厦门稀土材料研究所4号5楼';

ALTER TABLE "site_settings" ALTER COLUMN "icp" SET DEFAULT '闽ICP备19009650号-1';

ALTER TABLE "site_settings" ALTER COLUMN "security_registration" SET DEFAULT '闽公网安备 35021102001469号';

ALTER TABLE "home_highlights" ADD COLUMN "school_intro" varchar;

ALTER TABLE "home_highlights" ADD COLUMN "school_intro_en" varchar;

ALTER TABLE "_home_highlights_v" ADD COLUMN "version_school_intro" varchar;

ALTER TABLE "_home_highlights_v" ADD COLUMN "version_school_intro_en" varchar;

ALTER TABLE "articles" DROP COLUMN "content_html";

ALTER TABLE "_articles_v" DROP COLUMN "version_content_html";

ALTER TABLE "products" DROP COLUMN "price";

ALTER TABLE "products" DROP COLUMN "subcategory";

ALTER TABLE "products" DROP COLUMN "intro_html";

ALTER TABLE "products" DROP COLUMN "content_html";

ALTER TABLE "_products_v" DROP COLUMN "version_price";

ALTER TABLE "_products_v" DROP COLUMN "version_subcategory";

ALTER TABLE "_products_v" DROP COLUMN "version_intro_html";

ALTER TABLE "_products_v" DROP COLUMN "version_content_html";

ALTER TABLE "solutions" DROP COLUMN "group_slug";

ALTER TABLE "solutions" DROP COLUMN "content_html";

ALTER TABLE "_solutions_v" DROP COLUMN "version_group_slug";

ALTER TABLE "_solutions_v" DROP COLUMN "version_content_html";

ALTER TABLE "cases" DROP COLUMN "group_slug";

ALTER TABLE "cases" DROP COLUMN "date";

ALTER TABLE "cases" DROP COLUMN "content_html";

ALTER TABLE "_cases_v" DROP COLUMN "version_group_slug";

ALTER TABLE "_cases_v" DROP COLUMN "version_date";

ALTER TABLE "_cases_v" DROP COLUMN "version_content_html";

ALTER TABLE "home_highlights" DROP COLUMN "mobile_image_id";

ALTER TABLE "home_highlights" DROP COLUMN "mobile_image_path";

ALTER TABLE "_home_highlights_v" DROP COLUMN "version_mobile_image_id";

ALTER TABLE "_home_highlights_v" DROP COLUMN "version_mobile_image_path";

ALTER TABLE "resources" DROP COLUMN "file_url";

ALTER TABLE "resources" DROP COLUMN "file_label";

ALTER TABLE "resources" DROP COLUMN "file_size";

ALTER TABLE "_resources_v" DROP COLUMN "version_file_url";

ALTER TABLE "_resources_v" DROP COLUMN "version_file_label";

ALTER TABLE "_resources_v" DROP COLUMN "version_file_size";

ALTER TABLE "site_settings" DROP COLUMN "partner_name";

ALTER TABLE "site_settings" DROP COLUMN "sales_phone";

ALTER TABLE "site_settings" DROP COLUMN "fax";

DROP TYPE "public"."enum_products_product_kind";

DROP TYPE "public"."enum_products_subcategory";

DROP TYPE "public"."enum__products_v_version_product_kind";

DROP TYPE "public"."enum__products_v_version_subcategory";

DROP TYPE "public"."enum_solutions_group_slug";

DROP TYPE "public"."enum__solutions_v_version_group_slug";

DROP TYPE "public"."enum_cases_group_slug";

DROP TYPE "public"."enum__cases_v_version_group_slug";

DROP TYPE "public"."enum_research_page_directions_icon";
`))
}
