import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_places_market_day" AS ENUM('daily', 'Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon', 'Pasah', 'Beteng', 'Kajeng');
  CREATE TYPE "public"."enum_places_facilities" AS ENUM('parking', 'toilets', 'food', 'shade', 'lifeguard', 'prayer-room', 'wheelchair', 'showers', 'atm');
  CREATE TYPE "public"."enum_places_good_for" AS ENUM('kids', 'swimming', 'surfing', 'snorkelling', 'sunset', 'local-life');
  CREATE TYPE "public"."enum_places_status" AS ENUM('draft', 'published', 'archived');
  CREATE TYPE "public"."enum_places_type" AS ENUM('beach', 'market', 'mall', 'playground', 'park', 'square', 'waterfall');
  CREATE TYPE "public"."enum_places_translation" AS ENUM('machine', 'reviewed');
  CREATE TABLE "places_market_day" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_places_market_day",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "places_facilities" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_places_facilities",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "places_good_for" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_places_good_for",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "places_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar
  );
  
  CREATE TABLE "places" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"status" "enum_places_status" DEFAULT 'draft',
  	"type" "enum_places_type" NOT NULL,
  	"destination_id" integer,
  	"area" varchar,
  	"address" varchar,
  	"geo_lat" numeric,
  	"geo_lng" numeric,
  	"osm_ref" varchar,
  	"wikidata" varchar,
  	"opening_hours" varchar,
  	"website" varchar,
  	"market_hours" varchar,
  	"hero_image_id" integer,
  	"last_checked" timestamp(3) with time zone,
  	"seo_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "places_locales" (
  	"translation" "enum_places_translation",
  	"fee_note" varchar,
  	"safety" varchar,
  	"excerpt" varchar,
  	"body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "places_id" integer;
  ALTER TABLE "places_market_day" ADD CONSTRAINT "places_market_day_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "places_facilities" ADD CONSTRAINT "places_facilities_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "places_good_for" ADD CONSTRAINT "places_good_for_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "places_sources" ADD CONSTRAINT "places_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "places" ADD CONSTRAINT "places_destination_id_destinations_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "places" ADD CONSTRAINT "places_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "places" ADD CONSTRAINT "places_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "places_locales" ADD CONSTRAINT "places_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "places_market_day_order_idx" ON "places_market_day" USING btree ("order");
  CREATE INDEX "places_market_day_parent_idx" ON "places_market_day" USING btree ("parent_id");
  CREATE INDEX "places_facilities_order_idx" ON "places_facilities" USING btree ("order");
  CREATE INDEX "places_facilities_parent_idx" ON "places_facilities" USING btree ("parent_id");
  CREATE INDEX "places_good_for_order_idx" ON "places_good_for" USING btree ("order");
  CREATE INDEX "places_good_for_parent_idx" ON "places_good_for" USING btree ("parent_id");
  CREATE INDEX "places_sources_order_idx" ON "places_sources" USING btree ("_order");
  CREATE INDEX "places_sources_parent_id_idx" ON "places_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "places_slug_idx" ON "places" USING btree ("slug");
  CREATE INDEX "places_status_idx" ON "places" USING btree ("status");
  CREATE INDEX "places_type_idx" ON "places" USING btree ("type");
  CREATE INDEX "places_destination_idx" ON "places" USING btree ("destination_id");
  CREATE UNIQUE INDEX "places_osm_ref_idx" ON "places" USING btree ("osm_ref");
  CREATE INDEX "places_hero_image_idx" ON "places" USING btree ("hero_image_id");
  CREATE INDEX "places_seo_seo_image_idx" ON "places" USING btree ("seo_image_id");
  CREATE INDEX "places_updated_at_idx" ON "places" USING btree ("updated_at");
  CREATE INDEX "places_created_at_idx" ON "places" USING btree ("created_at");
  CREATE UNIQUE INDEX "places_locales_locale_parent_id_unique" ON "places_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "places_locales_parent_id_idx" ON "places_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_places_fk" FOREIGN KEY ("places_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_places_id_idx" ON "payload_locked_documents_rels" USING btree ("places_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "places_market_day" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "places_facilities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "places_good_for" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "places_sources" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "places" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "places_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "places_market_day" CASCADE;
  DROP TABLE "places_facilities" CASCADE;
  DROP TABLE "places_good_for" CASCADE;
  DROP TABLE "places_sources" CASCADE;
  DROP TABLE "places" CASCADE;
  DROP TABLE "places_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_places_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_places_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "places_id";
  DROP TYPE "public"."enum_places_market_day";
  DROP TYPE "public"."enum_places_facilities";
  DROP TYPE "public"."enum_places_good_for";
  DROP TYPE "public"."enum_places_status";
  DROP TYPE "public"."enum_places_type";
  DROP TYPE "public"."enum_places_translation";`)
}
