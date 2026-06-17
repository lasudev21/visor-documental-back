/*
  Warnings:

  - You are about to drop the column `fecha_documento` on the `archivos` table. All the data in the column will be lost.
  - You are about to drop the column `tamaño_bytes` on the `archivos` table. All the data in the column will be lost.
  - Added the required column `carpeta_id` to the `archivos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tamano_bytes` to the `archivos` table without a default value. This is not possible if the table is not empty.
  - Made the column `fecha_actualizacion` on table `archivos` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "archivos_usuario_creacion_id_idx";

-- AlterTable
ALTER TABLE "archivos" DROP COLUMN "fecha_documento",
DROP COLUMN "tamaño_bytes",
ADD COLUMN     "carpeta_id" INTEGER NOT NULL,
ADD COLUMN     "extension" VARCHAR(20),
ADD COLUMN     "fecha_desde" TIMESTAMP(3),
ADD COLUMN     "fecha_hasta" TIMESTAMP(3),
ADD COLUMN     "nombre_original" VARCHAR(255),
ADD COLUMN     "tamano_bytes" BIGINT NOT NULL,
ALTER COLUMN "fecha_actualizacion" SET NOT NULL;

-- CreateTable
CREATE TABLE "carpetas" (
    "id" SERIAL NOT NULL,
    "empresa_id" INTEGER NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "ruta" TEXT NOT NULL,
    "nivel" VARCHAR(20),
    "padre_id" INTEGER,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "carpetas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "carpetas_empresa_id_idx" ON "carpetas"("empresa_id");

-- CreateIndex
CREATE INDEX "carpetas_padre_id_idx" ON "carpetas"("padre_id");

-- CreateIndex
CREATE INDEX "archivos_carpeta_id_idx" ON "archivos"("carpeta_id");

-- CreateIndex
CREATE INDEX "archivos_fecha_desde_idx" ON "archivos"("fecha_desde");

-- CreateIndex
CREATE INDEX "archivos_fecha_hasta_idx" ON "archivos"("fecha_hasta");

-- CreateIndex
CREATE INDEX "archivos_eliminado_idx" ON "archivos"("eliminado");

-- AddForeignKey
ALTER TABLE "carpetas" ADD CONSTRAINT "carpetas_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "carpetas" ADD CONSTRAINT "carpetas_padre_id_fkey" FOREIGN KEY ("padre_id") REFERENCES "carpetas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "archivos" ADD CONSTRAINT "archivos_carpeta_id_fkey" FOREIGN KEY ("carpeta_id") REFERENCES "carpetas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
