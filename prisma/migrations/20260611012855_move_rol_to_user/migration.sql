/*
  Warnings:

  - You are about to drop the column `rol_id` on the `users_empresas` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "users_empresas" DROP CONSTRAINT "users_empresas_rol_id_fkey";

-- DropIndex
DROP INDEX "users_empresas_rol_id_idx";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "rol_id" INTEGER;

-- AlterTable
ALTER TABLE "users_empresas" DROP COLUMN "rol_id";

-- CreateIndex
CREATE INDEX "users_rol_id_idx" ON "users"("rol_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
