import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "artifacts" ADD COLUMN "install_claude_marketplace" varchar;
  ALTER TABLE "artifacts" ADD COLUMN "install_claude_marketplace_name" varchar;
  ALTER TABLE "artifacts" ADD COLUMN "install_claude_plugin" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "artifacts" DROP COLUMN "install_claude_marketplace";
  ALTER TABLE "artifacts" DROP COLUMN "install_claude_marketplace_name";
  ALTER TABLE "artifacts" DROP COLUMN "install_claude_plugin";`)
}
