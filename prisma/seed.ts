import { PrismaClient, TipoAccion } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  const rolesData = [
    { nombre: 'Administrador' },
    { nombre: 'Usuario' },
  ];

  // Crear roles
  for (const roleData of rolesData) {
    const role = await prisma.rol.upsert({
      where: { nombre: roleData.nombre },
      update: {},
      create: roleData,
    });
    console.log('✅ Rol creado:', role.nombre);
  }

  // Crear empresas
  const empresaData = [
    { nombre: 'INCAUCA', estado: true },
    { nombre: 'PROVIDENCIA', estado: true },
  ];

  for (const empData of empresaData) {
    const existingEmpresa = await prisma.empresa.findFirst({ where: { nombre: empData.nombre } });
    if (existingEmpresa) {
      console.log(`⚠️ Empresa ya existe: ${existingEmpresa.nombre}`);
      continue;
    }
    const empresa = await prisma.empresa.create({
      data: empData,
    });
    console.log('✅ Empresa creada:', empresa.nombre);
  }

  // Crear permisos
  const permisosData = [
    { nombre: 'Administración', ruta: '', icono: 'cog', orden: 1, permisoPadreId: null },
    { nombre: 'Usuarios', ruta: '/dashboard/administracion/usuarios', icono: 'user', orden: 1, permisoPadreId: 1 },
    { nombre: 'Empresas', ruta: '/dashboard/administracion/empresas', icono: 'building', orden: 2, permisoPadreId: 1 },
    { nombre: 'Gestor Documental', ruta: '/dashboard/gestor-documental', icono: 'folder', orden: 2, permisoPadreId: null },
  ];

  for (const permisoData of permisosData) {
    const permiso = await prisma.permiso.upsert({
      where: { nombre: permisoData.nombre },
      update: {
        icono: permisoData.icono,
        orden: permisoData.orden,
        ruta: permisoData.ruta,
        permisoPadreId: permisoData.permisoPadreId,
      },
      create: permisoData,
    });

    console.log('✅ Permiso creado:', permiso.nombre);
  }

  // Crear RolesPermisos
  const rolPermisosData = [
    { rol: "Administrador", permiso: "Administración", acciones: [] },
    { rol: "Administrador", permiso: "Usuarios", acciones: ['CREAR', 'EDITAR', 'ELIMINAR', 'VER'] },
    { rol: "Administrador", permiso: "Empresas", acciones: ['CREAR', 'EDITAR', 'ELIMINAR', 'VER'] },
    { rol: "Administrador", permiso: "Gestor Documental", acciones: ['CREAR', 'EDITAR', 'ELIMINAR', 'EXPORTAR', 'VER'] },
  ];

  for (const rpData of rolPermisosData) {
    const permiso = await prisma.permiso.findUnique({ where: { nombre: rpData.permiso } });
    const rol = await prisma.rol.findUnique({ where: { nombre: rpData.rol } });
    if (permiso && rol) {
      const rolPermiso = await prisma.rolPermiso.findFirst({
        where: {
          rolId: rol.id,
          permisoId: permiso.id,
        }
      });
      if (!rolPermiso) {
        // Crear RolPermiso
        const newRolPermiso = await prisma.rolPermiso.create({
          data: {
            rolId: rol.id,
            permisoId: permiso.id,
          },
        });
        // Crear acciones para el rolPermiso
        for (const accion of rpData.acciones) {
          await prisma.permisoAccion.create({
            data: {
              rolPermisoId: newRolPermiso.id,
              accion: accion as TipoAccion,
            },
          });
        }
      } else {
        // Sincronizar acciones: eliminar las que ya no están y crear las nuevas
        const accionesExistentes = await prisma.permisoAccion.findMany({
          where: { rolPermisoId: rolPermiso.id },
        });
        const accionesActuales = accionesExistentes.map(a => a.accion as string);
        const accionesDeseadas = rpData.acciones;

        const accionesAEliminar = accionesActuales.filter(a => !accionesDeseadas.includes(a));
        const accionesAAgregar = accionesDeseadas.filter(a => !accionesActuales.includes(a));

        if (accionesAEliminar.length > 0) {
          await prisma.permisoAccion.deleteMany({
            where: {
              rolPermisoId: rolPermiso.id,
              accion: { in: accionesAEliminar as TipoAccion[] },
            },
          });
        }

        for (const accion of accionesAAgregar) {
          await prisma.permisoAccion.create({
            data: {
              rolPermisoId: rolPermiso.id,
              accion: accion as TipoAccion,
            },
          });
        }
      }
      //  const rolPermiso = await prisma.rolPermiso.findUnique({
      console.log(`✅ RolPermiso creado para rolId ${rol.nombre} y permiso ${permiso.nombre}`);
    } else {
      console.warn(`⚠️ Permiso no encontrado: ${rpData.permiso}. No se pudo crear RolPermiso para rolId ${rpData.rol}`);
    }
  }

  // Hashear contraseña
  const hashedPassword = await bcrypt.hash('Admin2026!', 10);

  // Crear usuario superadministrador
  const usuario = await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      password: hashedPassword,
      nombres: 'Super',
      apellidos: 'Administrador',
      email: 'admin@sistema.com',
      estado: true,
      rolId: 1,
    },
  });
  console.log('✅ Usuario creado:', usuario.username);

  // Relacionar usuario con empresas
  const usuarioEmpresaData = [
    { usuario: "superadmin", empresas: ["INCAUCA", "PROVIDENCIA"] },
  ];

  for (const ueData of usuarioEmpresaData) {
    const user = await prisma.user.findUnique({ where: { username: ueData.usuario } });
    if (user) {
      for (const empresaNombre of ueData.empresas) {
        const empresa = await prisma.empresa.findFirst({ where: { nombre: empresaNombre } });
        if (empresa) {
          await prisma.userEmpresa.upsert({
            where: {
              userId_empresaId: {
                userId: user.id,
                empresaId: empresa.id,
              },
            },
            update: {},
            create: {
              userId: user.id,
              empresaId: empresa.id,
            },
          });
          console.log(`✅ Usuario ${user.username} asignado a empresa: ${empresa.nombre}`);
        }
      }
    }

    console.log('🎉 Seed completado exitosamente!');
  }

}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

