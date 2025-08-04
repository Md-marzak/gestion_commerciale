// src/migrations/...-create-bon-livraison.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBonLivraison1650000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "bon_livraison" (
        "id" SERIAL PRIMARY KEY,
        "reference" VARCHAR NOT NULL,
        "date_creation" TIMESTAMP NOT NULL DEFAULT now(),
        "est_livree" BOOLEAN NOT NULL DEFAULT false,
        "sale_id" INTEGER REFERENCES "sale"("id"),
        "magasinier_id" INTEGER REFERENCES "user"("id")
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "bon_livraison"`);
  }
}