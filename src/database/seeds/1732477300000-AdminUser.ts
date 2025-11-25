import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';

export class AdminUser1732477300000 implements MigrationInterface {
  name = 'AdminUser1732477300000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('password123', saltRounds);

    // Insert admin user
    await queryRunner.query(
      `
      INSERT INTO "users" ("username", "password", "createdAt", "updatedAt")
      VALUES ($1, $2, NOW(), NOW())
      ON CONFLICT ("username") DO NOTHING
    `,
      ['admin', hashedPassword],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove admin user
    await queryRunner.query(
      `
      DELETE FROM "users" WHERE "username" = $1
    `,
      ['admin'],
    );
  }
}
