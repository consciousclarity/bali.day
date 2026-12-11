import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."_locales" ADD VALUE IF NOT EXISTS 'zh';
  ALTER TYPE "public"."_locales" ADD VALUE IF NOT EXISTS 'ko';
  ALTER TYPE "public"."_locales" ADD VALUE IF NOT EXISTS 'ja';
  ALTER TYPE "public"."_locales" ADD VALUE IF NOT EXISTS 'ru';
  ALTER TYPE "public"."_locales" ADD VALUE IF NOT EXISTS 'es';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "tours_highlights" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "tours_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "destinations_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "events_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "temples_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "notices_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "categories_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "faqs_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "pages_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "media_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  DELETE FROM "ui_strings_locales" WHERE "_locale"::text IN ('zh', 'ko', 'ja', 'ru', 'es');
  ALTER TABLE "tours_highlights" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "tours_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "destinations_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "events_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "temples_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "notices_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "categories_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "faqs_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "pages_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "media_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "ui_strings_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  DROP TYPE "public"."_locales";
  CREATE TYPE "public"."_locales" AS ENUM('en', 'id', 'de', 'fr');
  ALTER TABLE "tours_highlights" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "tours_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "destinations_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "events_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "temples_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "notices_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "categories_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "faqs_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "pages_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "media_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "ui_strings_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";`)
}
