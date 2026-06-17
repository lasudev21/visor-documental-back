import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const userSelect = {
    id: true,
    nombres: true,
    apellidos: true,
    username: true,
    email: true,
    telefono1: true,
    estado: true,
    createdAt: true,
    updatedAt: true,
    rolId: true,
    rol: {
        select: { id: true, nombre: true },
    },
    usersEmpresas: {
        select: {
            empresa: {
                select: { id: true, nombre: true, estado: true },
            },
        },
    },
} as const;

const formatUser = (user: any) => ({
    ...user,
    empresas: user.usersEmpresas.map((ue: any) => ue.empresa),
    usersEmpresas: undefined,
});

export const getUsuarios = async (_req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: userSelect,
            orderBy: { id: "asc" },
        });

        const empresas = await prisma.empresa.findMany({
            select: { id: true, nombre: true, estado: true },
        });

        const roles = await prisma.rol.findMany({
            select: { id: true, nombre: true },
        });

        return res.status(200).json({
            success: true,
            data: {
                usuarios: users.map(formatUser),
                empresas,
                roles,
            },

        });
    } catch (error) {
        console.error("Error en getUsuarios:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const getUsuarioById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: "ID inválido" });
        }

        const user = await prisma.user.findUnique({
            where: { id },
            select: userSelect,
        });

        if (!user) {
            return res.status(404).json({ success: false, message: "Usuario no encontrado" });
        }

        return res.status(200).json({ success: true, data: formatUser(user) });
    } catch (error) {
        console.error("Error en getUsuarioById:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const createUsuario = async (req: Request, res: Response) => {
    try {
        const { nombres, apellidos, username, email, telefono1, password, estado = true, rolId, usersEmpresas, empresaIds } = req.body;

        if (!username || !password) {
            return res.status(400).json({ success: false, message: "username y password son requeridos" });
        }

        const existing = await prisma.user.findUnique({ where: { username } });
        if (existing) {
            return res.status(409).json({ success: false, message: "El username ya está en uso" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Acepta tanto usersEmpresas: [{ empresaId }] como empresaIds: [1, 2]
        const empresasToCreate: { empresaId: number }[] =
            usersEmpresas?.length
                ? usersEmpresas.map((ue: { empresaId: number }) => ({ empresaId: Number(ue.empresaId) }))
                : empresaIds?.length
                    ? (empresaIds as number[]).map((empresaId) => ({ empresaId }))
                    : [];

        const user = await prisma.user.create({
            data: {
                nombres,
                apellidos,
                username,
                email,
                telefono1,
                password: hashedPassword,
                estado,
                rolId: rolId ? Number(rolId) : null,
                usersEmpresas: empresasToCreate.length
                    ? { create: empresasToCreate }
                    : undefined,
            },
            select: userSelect,
        });

        return res.status(201).json({ success: true, data: formatUser(user) });
    } catch (error) {
        console.error("Error en createUsuario:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const updateUsuario = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: "ID inválido" });
        }

        const existing = await prisma.user.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ success: false, message: "Usuario no encontrado" });
        }

        const { nombres, apellidos, username, email, telefono1, password, estado, rolId, usersEmpresas, empresaIds } = req.body;

        if (username && username !== existing.username) {
            const usernameInUse = await prisma.user.findUnique({ where: { username } });
            if (usernameInUse) {
                return res.status(409).json({ success: false, message: "El username ya está en uso" });
            }
        }

        const data: Record<string, any> = {};
        if (nombres !== undefined) data.nombres = nombres;
        if (apellidos !== undefined) data.apellidos = apellidos;
        if (username !== undefined) data.username = username;
        if (email !== undefined) data.email = email;
        if (telefono1 !== undefined) data.telefono1 = telefono1;
        if (estado !== undefined) data.estado = estado;
        if (rolId !== undefined) data.rolId = rolId ? Number(rolId) : null;
        if (password) data.password = await bcrypt.hash(password, 10);

        // Sincronizar empresas si se envían (acepta ambos formatos)
        const empresasPayload = usersEmpresas ?? empresaIds;
        if (empresasPayload !== undefined) {
            const empresasToCreate: { empresaId: number }[] = Array.isArray(empresasPayload)
                ? empresasPayload.map((item: number | { empresaId: number }) =>
                    typeof item === "number" ? { empresaId: item } : { empresaId: Number(item.empresaId) }
                )
                : [];

            await prisma.userEmpresa.deleteMany({ where: { userId: id } });
            data.usersEmpresas = { create: empresasToCreate };
        }

        const user = await prisma.user.update({
            where: { id },
            data,
            select: userSelect,
        });

        return res.status(200).json({ success: true, data: formatUser(user) });
    } catch (error) {
        console.error("Error en updateUsuario:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const deleteUsuario = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: "ID inválido" });
        }

        const existing = await prisma.user.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ success: false, message: "Usuario no encontrado" });
        }

        await prisma.user.delete({ where: { id } });

        return res.status(200).json({ success: true, message: "Usuario eliminado correctamente" });
    } catch (error) {
        console.error("Error en deleteUsuario:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};
