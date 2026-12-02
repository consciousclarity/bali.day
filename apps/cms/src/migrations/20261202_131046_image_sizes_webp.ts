import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "sizes_card_large_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_card_large_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_card_large_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_card_large_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_card_large_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_card_large_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_wide_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_wide_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_wide_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_wide_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_wide_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_wide_filename" varchar;
  CREATE INDEX "media_sizes_card_large_sizes_card_large_filename_idx" ON "media" USING btree ("sizes_card_large_filename");
  CREATE INDEX "media_sizes_wide_sizes_wide_filename_idx" ON "media" USING btree ("sizes_wide_filename");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "media_sizes_card_large_sizes_card_large_filename_idx";
  DROP INDEX "media_sizes_wide_sizes_wide_filename_idx";
  ALTER TABLE "media" DROP COLUMN "sizes_card_large_url";
  ALTER TABLE "media" DROP COLUMN "sizes_card_large_width";
  ALTER TABLE "media" DROP COLUMN "sizes_card_large_height";
  ALTER TABLE "media" DROP COLUMN "sizes_card_large_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_card_large_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_card_large_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_wide_url";
  ALTER TABLE "media" DROP COLUMN "sizes_wide_width";
  ALTER TABLE "media" DROP COLUMN "sizes_wide_height";
  ALTER TABLE "media" DROP COLUMN "sizes_wide_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_wide_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_wide_filename";`)
}
