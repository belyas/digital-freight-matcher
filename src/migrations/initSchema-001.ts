import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema001 implements MigrationInterface {
  name = 'InitSchema001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log("Running InitSchema001 migration to add email column to clients table");
    // Drop email if exists to avoid conflicts
    const table = await queryRunner.getTable("clients");
    const emailColumn = table?.findColumnByName("email");
    if (emailColumn) {
      await queryRunner.query(`ALTER TABLE "clients" DROP COLUMN "email"`);
    }
    await queryRunner.query(`ALTER TABLE "clients" ADD COLUMN "email" text`);
    await queryRunner.query(`UPDATE "clients" SET "email" = 'unknown@example.com' WHERE "email" IS NULL`);
    await queryRunner.query(`ALTER TABLE "clients" ALTER COLUMN "email" SET NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  //   ALTER TABLE "clients" DROP COLUMN "email";
  }
}
