/*
  Warnings:

  - The `nivel` column on the `carpetas` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "NivelCarpeta" AS ENUM ('YEAR', 'MONTH', 'DAY', 'CUSTOM');

-- AlterTable
ALTER TABLE "carpetas" DROP COLUMN "nivel",
ADD COLUMN     "nivel" "NivelCarpeta";
