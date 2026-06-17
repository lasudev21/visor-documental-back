-- CreateTable
CREATE TABLE "archivos" (
    "id" SERIAL NOT NULL,
    "empresa_id" INTEGER NOT NULL,
    "nombre_archivo" VARCHAR(255) NOT NULL,
    "ruta_almacenamiento" TEXT NOT NULL,
    "fecha_documento" DATE NOT NULL,
    "tamaño_bytes" BIGINT NOT NULL,
    "tipo_mime" VARCHAR(100),
    "hash_sha256" VARCHAR(64),
    "usuario_creacion_id" INTEGER,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3),
    "eliminado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "archivos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "archivos_empresa_id_idx" ON "archivos"("empresa_id");

-- CreateIndex
CREATE INDEX "archivos_usuario_creacion_id_idx" ON "archivos"("usuario_creacion_id");

-- AddForeignKey
ALTER TABLE "archivos" ADD CONSTRAINT "archivos_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "archivos" ADD CONSTRAINT "archivos_usuario_creacion_id_fkey" FOREIGN KEY ("usuario_creacion_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
