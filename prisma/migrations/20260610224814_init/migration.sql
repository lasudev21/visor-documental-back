-- CreateEnum
CREATE TYPE "TipoAccion" AS ENUM ('VER', 'CREAR', 'EDITAR', 'ELIMINAR', 'EXPORTAR');

-- CreateTable
CREATE TABLE "empresas" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permisos" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "ruta" VARCHAR(200),
    "icono" VARCHAR(80),
    "orden" INTEGER,
    "permiso_padre_id" INTEGER,

    CONSTRAINT "permisos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles_permisos" (
    "id" SERIAL NOT NULL,
    "rol_id" INTEGER NOT NULL,
    "permiso_id" INTEGER NOT NULL,

    CONSTRAINT "roles_permisos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permisos_acciones" (
    "id" SERIAL NOT NULL,
    "rol_permiso_id" INTEGER NOT NULL,
    "accion" "TipoAccion" NOT NULL,

    CONSTRAINT "permisos_acciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nombres" VARCHAR(150),
    "apellidos" VARCHAR(150),
    "telefono1" VARCHAR(20),
    "username" VARCHAR(100),
    "password" VARCHAR(500),
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "email" VARCHAR(50),
    "token_version" INTEGER NOT NULL DEFAULT 0,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users_empresas" (
    "user_id" INTEGER NOT NULL,
    "empresa_id" INTEGER NOT NULL,
    "rol_id" INTEGER,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_empresas_pkey" PRIMARY KEY ("user_id","empresa_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_nombre_key" ON "permisos"("nombre");

-- CreateIndex
CREATE INDEX "permisos_permiso_padre_id_idx" ON "permisos"("permiso_padre_id");

-- CreateIndex
CREATE INDEX "roles_permisos_rol_id_idx" ON "roles_permisos"("rol_id");

-- CreateIndex
CREATE INDEX "roles_permisos_permiso_id_idx" ON "roles_permisos"("permiso_id");

-- CreateIndex
CREATE UNIQUE INDEX "roles_permisos_rol_id_permiso_id_key" ON "roles_permisos"("rol_id", "permiso_id");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_acciones_rol_permiso_id_accion_key" ON "permisos_acciones"("rol_permiso_id", "accion");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_empresas_empresa_id_idx" ON "users_empresas"("empresa_id");

-- CreateIndex
CREATE INDEX "users_empresas_rol_id_idx" ON "users_empresas"("rol_id");

-- AddForeignKey
ALTER TABLE "permisos" ADD CONSTRAINT "permisos_permiso_padre_id_fkey" FOREIGN KEY ("permiso_padre_id") REFERENCES "permisos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roles_permisos" ADD CONSTRAINT "roles_permisos_permiso_id_fkey" FOREIGN KEY ("permiso_id") REFERENCES "permisos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roles_permisos" ADD CONSTRAINT "roles_permisos_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permisos_acciones" ADD CONSTRAINT "permisos_acciones_rol_permiso_id_fkey" FOREIGN KEY ("rol_permiso_id") REFERENCES "roles_permisos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_empresas" ADD CONSTRAINT "users_empresas_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_empresas" ADD CONSTRAINT "users_empresas_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_empresas" ADD CONSTRAINT "users_empresas_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
