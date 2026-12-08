import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_tours_translation" AS ENUM('machine', 'reviewed');
  CREATE TYPE "public"."enum_destinations_translation" AS ENUM('machine', 'reviewed');
  CREATE TYPE "public"."enum_events_translation" AS ENUM('machine', 'reviewed');
  CREATE TYPE "public"."enum_temples_translation" AS ENUM('machine', 'reviewed');
  CREATE TYPE "public"."enum_ui_strings_translation" AS ENUM('machine', 'reviewed');
  CREATE TABLE "notices_locales" (
  	"title" varchar NOT NULL,
  	"area" varchar,
  	"details" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_strings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"source" varchar NOT NULL,
  	"source_changed" boolean DEFAULT false,
  	"context" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "ui_strings_locales" (
  	"text" varchar,
  	"translation" "enum_ui_strings_translation",
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "tours_locales" ADD COLUMN "translation" "enum_tours_translation";
  ALTER TABLE "destinations_locales" ADD COLUMN "translation" "enum_destinations_translation";
  ALTER TABLE "events_locales" ADD COLUMN "translation" "enum_events_translation";
  ALTER TABLE "temples_locales" ADD COLUMN "translation" "enum_temples_translation";
  ALTER TABLE "temples_locales" ADD COLUMN "visitor_note" varchar;
  ALTER TABLE "temples_locales" ADD COLUMN "excerpt" varchar;
  ALTER TABLE "temples_locales" ADD COLUMN "body" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "ui_strings_id" integer;
  ALTER TABLE "notices_locales" ADD CONSTRAINT "notices_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_strings_locales" ADD CONSTRAINT "ui_strings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_strings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "notices_locales_locale_parent_id_unique" ON "notices_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "notices_locales_parent_id_idx" ON "notices_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_strings_key_idx" ON "ui_strings" USING btree ("key");
  CREATE INDEX "ui_strings_updated_at_idx" ON "ui_strings" USING btree ("updated_at");
  CREATE INDEX "ui_strings_created_at_idx" ON "ui_strings" USING btree ("created_at");
  CREATE UNIQUE INDEX "ui_strings_locales_locale_parent_id_unique" ON "ui_strings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_strings_locales_parent_id_idx" ON "ui_strings_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ui_strings_fk" FOREIGN KEY ("ui_strings_id") REFERENCES "public"."ui_strings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_ui_strings_id_idx" ON "payload_locked_documents_rels" USING btree ("ui_strings_id");
  -- Keep the existing English text: copy it into the locale tables before the old columns go.
  INSERT INTO "temples_locales" ("visitor_note", "excerpt", "body", "_locale", "_parent_id")
    SELECT "visitor_note", "excerpt", "body", 'en', "id" FROM "temples"
    ON CONFLICT ("_locale", "_parent_id") DO UPDATE SET "visitor_note" = EXCLUDED."visitor_note", "excerpt" = EXCLUDED."excerpt", "body" = EXCLUDED."body";
  INSERT INTO "notices_locales" ("title", "area", "details", "_locale", "_parent_id")
    SELECT "title", "area", "details", 'en', "id" FROM "notices";
  ALTER TABLE "temples" DROP COLUMN "visitor_note";
  ALTER TABLE "temples" DROP COLUMN "excerpt";
  ALTER TABLE "temples" DROP COLUMN "body";
  ALTER TABLE "notices" DROP COLUMN "title";
  ALTER TABLE "notices" DROP COLUMN "area";
  ALTER TABLE "notices" DROP COLUMN "details";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "notices_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ui_strings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ui_strings_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "notices_locales" CASCADE;
  DROP TABLE "ui_strings" CASCADE;
  DROP TABLE "ui_strings_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_ui_strings_fk";
  
  DROP INDEX "payload_locked_documents_rels_ui_strings_id_idx";
  ALTER TABLE "temples" ADD COLUMN "visitor_note" varchar;
  ALTER TABLE "temples" ADD COLUMN "excerpt" varchar;
  ALTER TABLE "temples" ADD COLUMN "body" jsonb;
  ALTER TABLE "notices" ADD COLUMN "title" varchar NOT NULL;
  ALTER TABLE "notices" ADD COLUMN "area" varchar;
  ALTER TABLE "notices" ADD COLUMN "details" varchar;
  ALTER TABLE "tours_locales" DROP COLUMN "translation";
  ALTER TABLE "destinations_locales" DROP COLUMN "translation";
  ALTER TABLE "events_locales" DROP COLUMN "translation";
  ALTER TABLE "temples_locales" DROP COLUMN "translation";
  ALTER TABLE "temples_locales" DROP COLUMN "visitor_note";
  ALTER TABLE "temples_locales" DROP COLUMN "excerpt";
  ALTER TABLE "temples_locales" DROP COLUMN "body";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "ui_strings_id";
  DROP TYPE "public"."enum_tours_translation";
  DROP TYPE "public"."enum_destinations_translation";
  DROP TYPE "public"."enum_events_translation";
  DROP TYPE "public"."enum_temples_translation";
  DROP TYPE "public"."enum_ui_strings_translation";`)
}
