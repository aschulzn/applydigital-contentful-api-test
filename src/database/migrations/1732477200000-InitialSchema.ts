import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1732477200000 implements MigrationInterface {
  name = 'InitialSchema1732477200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "username" character varying NOT NULL,
        "password" character varying NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_username" UNIQUE ("username"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `);

    // Create products table
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "contentfulId" character varying NOT NULL,
        "sku" integer NOT NULL,
        "name" character varying NOT NULL,
        "brand" character varying NOT NULL,
        "model" character varying NOT NULL,
        "category" character varying NOT NULL,
        "color" character varying NOT NULL,
        "price" numeric(10,2) NOT NULL,
        "currency" character varying(3) NOT NULL,
        "stock" integer NOT NULL,
        "contentfulRevision" integer NOT NULL,
        "contentfulCreatedAt" TIMESTAMP NOT NULL,
        "contentfulUpdatedAt" TIMESTAMP NOT NULL,
        "deleted" boolean NOT NULL DEFAULT false,
        "deletedAt" TIMESTAMP DEFAULT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_products_contentfulId" UNIQUE ("contentfulId"),
        CONSTRAINT "UQ_products_sku" UNIQUE ("sku"),
        CONSTRAINT "PK_products_id" PRIMARY KEY ("id")
      )
    `);

    // Create sync_logs table
    await queryRunner.query(`
      CREATE TABLE "sync_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "success" boolean NOT NULL DEFAULT false,
        "lastProductUpdatedAt" TIMESTAMP DEFAULT NULL,
        "totalFetched" integer DEFAULT NULL,
        "totalUpserted" integer DEFAULT NULL,
        "totalSkipped" integer DEFAULT NULL,
        "duration" integer DEFAULT NULL,
        "error" text DEFAULT NULL,
        "errorMessage" text DEFAULT NULL,
        "startedAt" TIMESTAMP NOT NULL,
        "completedAt" TIMESTAMP NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_sync_logs_id" PRIMARY KEY ("id")
      )
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX "IDX_products_deleted" ON "products" ("deleted")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_category" ON "products" ("category")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_brand" ON "products" ("brand")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_sync_logs_success" ON "sync_logs" ("success")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_sync_logs_completedAt" ON "sync_logs" ("completedAt")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_sync_logs_completedAt"`);
    await queryRunner.query(`DROP INDEX "IDX_sync_logs_success"`);
    await queryRunner.query(`DROP INDEX "IDX_products_brand"`);
    await queryRunner.query(`DROP INDEX "IDX_products_category"`);
    await queryRunner.query(`DROP INDEX "IDX_products_deleted"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "sync_logs"`);
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
