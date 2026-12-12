import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_section" AS ENUM('living');
  CREATE TYPE "public"."enum_pages_translation" AS ENUM('machine', 'reviewed');
  CREATE TABLE "pages_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar
  );
  
  ALTER TABLE "pages" ADD COLUMN "section" "enum_pages_section";
  ALTER TABLE "pages" ADD COLUMN "order" numeric DEFAULT 0;
  ALTER TABLE "pages" ADD COLUMN "last_checked" timestamp(3) with time zone;
  ALTER TABLE "pages_locales" ADD COLUMN "translation" "enum_pages_translation";
  ALTER TABLE "pages_locales" ADD COLUMN "excerpt" varchar;
  ALTER TABLE "pages_sources" ADD CONSTRAINT "pages_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_sources_order_idx" ON "pages_sources" USING btree ("_order");
  CREATE INDEX "pages_sources_parent_id_idx" ON "pages_sources" USING btree ("_parent_id");
  CREATE INDEX "pages_section_idx" ON "pages" USING btree ("section");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_sources" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_sources" CASCADE;
  DROP INDEX "pages_section_idx";
  ALTER TABLE "pages" DROP COLUMN "section";
  ALTER TABLE "pages" DROP COLUMN "order";
  ALTER TABLE "pages" DROP COLUMN "last_checked";
  ALTER TABLE "pages_locales" DROP COLUMN "translation";
  ALTER TABLE "pages_locales" DROP COLUMN "excerpt";
  DROP TYPE "public"."enum_pages_section";
  DROP TYPE "public"."enum_pages_translation";`)
}
