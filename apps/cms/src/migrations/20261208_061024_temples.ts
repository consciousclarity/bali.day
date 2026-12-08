import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_temples_status" AS ENUM('draft', 'published', 'archived');
  CREATE TYPE "public"."enum_temples_kind" AS ENUM('sad-kahyangan', 'kahyangan-jagat', 'sea', 'water', 'royal', 'village', 'other');
  CREATE TYPE "public"."enum_temples_odalan_system" AS ENUM('pawukon', 'saka');
  CREATE TYPE "public"."enum_temples_odalan_wuku" AS ENUM('Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg', 'Wariga', 'Warigadean', 'Julungwangi', 'Sungsang', 'Dungulan', 'Kuningan', 'Langkir', 'Medangsia', 'Pujut', 'Pahang', 'Krulut', 'Merakih', 'Tambir', 'Medangkungan', 'Matal', 'Uye', 'Menail', 'Prangbakat', 'Bala', 'Ugu', 'Wayang', 'Klawu', 'Dukut', 'Watugunung');
  CREATE TYPE "public"."enum_temples_odalan_saptawara" AS ENUM('Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara');
  CREATE TYPE "public"."enum_temples_odalan_pancawara" AS ENUM('Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon');
  CREATE TYPE "public"."enum_temples_odalan_sasih" AS ENUM('Kasa', 'Karo', 'Katiga', 'Kapat', 'Kelima', 'Kenem', 'Kepitu', 'Kewulu', 'Kesanga', 'Kedasa', 'Jiyestha', 'Sadha');
  CREATE TYPE "public"."enum_temples_odalan_moon" AS ENUM('purnama', 'tilem');
  CREATE TYPE "public"."enum_temples_visitors" AS ENUM('welcome', 'outer', 'closed');
  CREATE TYPE "public"."enum_temples_confidence" AS ENUM('confirmed', 'single');
  CREATE TABLE "temples_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar
  );
  
  CREATE TABLE "temples" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"status" "enum_temples_status" DEFAULT 'draft',
  	"kind" "enum_temples_kind",
  	"destination_id" integer,
  	"village" varchar,
  	"odalan_ceremony" varchar DEFAULT 'Odalan',
  	"odalan_system" "enum_temples_odalan_system" DEFAULT 'pawukon' NOT NULL,
  	"odalan_wuku" "enum_temples_odalan_wuku",
  	"odalan_saptawara" "enum_temples_odalan_saptawara",
  	"odalan_pancawara" "enum_temples_odalan_pancawara",
  	"odalan_sasih" "enum_temples_odalan_sasih",
  	"odalan_moon" "enum_temples_odalan_moon",
  	"odalan_days" numeric DEFAULT 1,
  	"visitors" "enum_temples_visitors" DEFAULT 'outer',
  	"visitor_note" varchar,
  	"excerpt" varchar,
  	"body" jsonb,
  	"hero_image_id" integer,
  	"confidence" "enum_temples_confidence" DEFAULT 'single',
  	"geo_lat" numeric,
  	"geo_lng" numeric,
  	"seo_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "temples_locales" (
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "temples_id" integer;
  ALTER TABLE "temples_sources" ADD CONSTRAINT "temples_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temples"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temples" ADD CONSTRAINT "temples_destination_id_destinations_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "temples" ADD CONSTRAINT "temples_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "temples" ADD CONSTRAINT "temples_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "temples_locales" ADD CONSTRAINT "temples_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temples"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "temples_sources_order_idx" ON "temples_sources" USING btree ("_order");
  CREATE INDEX "temples_sources_parent_id_idx" ON "temples_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "temples_slug_idx" ON "temples" USING btree ("slug");
  CREATE INDEX "temples_status_idx" ON "temples" USING btree ("status");
  CREATE INDEX "temples_destination_idx" ON "temples" USING btree ("destination_id");
  CREATE INDEX "temples_hero_image_idx" ON "temples" USING btree ("hero_image_id");
  CREATE INDEX "temples_seo_seo_image_idx" ON "temples" USING btree ("seo_image_id");
  CREATE INDEX "temples_updated_at_idx" ON "temples" USING btree ("updated_at");
  CREATE INDEX "temples_created_at_idx" ON "temples" USING btree ("created_at");
  CREATE UNIQUE INDEX "temples_locales_locale_parent_id_unique" ON "temples_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "temples_locales_parent_id_idx" ON "temples_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_temples_fk" FOREIGN KEY ("temples_id") REFERENCES "public"."temples"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_temples_id_idx" ON "payload_locked_documents_rels" USING btree ("temples_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "temples_sources" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temples" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temples_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "temples_sources" CASCADE;
  DROP TABLE "temples" CASCADE;
  DROP TABLE "temples_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_temples_fk";
  
  DROP INDEX "payload_locked_documents_rels_temples_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "temples_id";
  DROP TYPE "public"."enum_temples_status";
  DROP TYPE "public"."enum_temples_kind";
  DROP TYPE "public"."enum_temples_odalan_system";
  DROP TYPE "public"."enum_temples_odalan_wuku";
  DROP TYPE "public"."enum_temples_odalan_saptawara";
  DROP TYPE "public"."enum_temples_odalan_pancawara";
  DROP TYPE "public"."enum_temples_odalan_sasih";
  DROP TYPE "public"."enum_temples_odalan_moon";
  DROP TYPE "public"."enum_temples_visitors";
  DROP TYPE "public"."enum_temples_confidence";`)
}
