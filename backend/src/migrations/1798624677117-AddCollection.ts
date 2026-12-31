import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCollection1798624677117 implements MigrationInterface {
    name = 'AddCollection1798624677117'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."collection_status_enum" AS ENUM('PRIVATE', 'PUBLISHED')`);
        await queryRunner.query(`CREATE TABLE "collection" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "title" character varying(255) NOT NULL, "description" text, "featuredImage" character varying, "status" "public"."collection_status_enum" NOT NULL DEFAULT 'PRIVATE', "ownerId" uuid NOT NULL, CONSTRAINT "PK_ad3f485bbc99d875491f44d7c85" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "collection" ADD CONSTRAINT "FK_71af9149c567d79c9532f7e47d0" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`CREATE TABLE "collection_apps_app" ("collectionId" uuid NOT NULL, "appId" uuid NOT NULL, CONSTRAINT "PK_cfc6730f8f40c41bbffba2e9327" PRIMARY KEY ("collectionId", "appId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8ec400b03ee55e6d60ba5bf32a" ON "collection_apps_app" ("collectionId") `);
        await queryRunner.query(`CREATE INDEX "IDX_de6e8491d94f53473902e177ee" ON "collection_apps_app" ("appId") `);
        await queryRunner.query(`ALTER TABLE "collection_apps_app" ADD CONSTRAINT "FK_8ec400b03ee55e6d60ba5bf32a1" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "collection_apps_app" ADD CONSTRAINT "FK_de6e8491d94f53473902e177ee6" FOREIGN KEY ("appId") REFERENCES "app"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "collection_apps_app"`);
        await queryRunner.query(`DROP TABLE "collection"`);
        await queryRunner.query(`DROP TYPE "public"."collection_status_enum"`);
    }

}
