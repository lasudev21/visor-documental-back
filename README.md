# Visor Documental Backend

Backend del sistema de Visor Documental construido con Node.js, Express, TypeScript y Prisma.

## Requisitos

- Node.js (v18 o superior)
- PostgreSQL
- npm o yarn

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
El archivo `.env` debe contener:
```
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
JWT_SECRET="..."
```

3. Ejecutar migraciones de base de datos:
```bash
npm run prisma:migrate
```

4. Generar cliente de Prisma:
```bash
npm run prisma:generate
```

5. Poblar base de datos con datos iniciales:
```bash
npm run prisma:seed
```

## Datos Iniciales (Seed)

Al ejecutar el seed se crean:

**Rol:**
- Administrador

**Empresas:**
- INCAUCA
- PROVIDENCIA

**Usuario:**
- Username: `superadministrador`
- Password: `Admin2026!`
- Asignado a ambas empresas con rol de Administrador

## Scripts Disponibles

- `npm run dev` - Ejecutar servidor en modo desarrollo con recarga automática
- `npm run build` - Compilar el proyecto TypeScript a JavaScript
- `npm start` - Ejecutar el servidor en producción
- `npm run prisma:generate` - Generar cliente de Prisma
- `npm run prisma:migrate` - Ejecutar migraciones de base de datos
- `npm run prisma:seed` - Poblar base de datos con datos iniciales
- `npm run prisma:studio` - Abrir Prisma Studio para explorar la base de datos

## Estructura del Proyecto

```
visor-documental-back/
├── src/                 # Código fuente TypeScript
│   └── index.ts        # Punto de entrada de la aplicación
├── prisma/             # Esquema y migraciones de Prisma
│   ├── schema.prisma   # Definición del esquema de base de datos
│   ├── seed.ts         # Datos iniciales de la base de datos
│   └── migrations/     # Migraciones de base de datos
├── dist/               # Código compilado (generado)
├── node_modules/       # Dependencias
├── .env                # Variables de entorno
├── tsconfig.json       # Configuración de TypeScript
└── package.json        # Dependencias y scripts

```

## Modelos de Base de Datos

El proyecto incluye los siguientes modelos:

- **Empresa**: Gestión de empresas
- **User**: Usuarios del sistema
- **Rol**: Roles de usuario
- **Permiso**: Permisos del sistema con estructura jerárquica
- **RolPermiso**: Relación entre roles y permisos
- **PermisoAccion**: Acciones específicas para cada permiso (VER, CREAR, EDITAR, ELIMINAR, EXPORTAR)
- **UserEmpresa**: Relación entre usuarios y empresas

## Tecnologías

- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **TypeScript** - Lenguaje tipado
- **Prisma** - ORM para PostgreSQL
- **JWT** - Autenticación
- **bcryptjs** - Encriptación de contraseñas
- **CORS** - Configuración de CORS
