import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getEmpresas = async (_req: Request, res: Response) => {
    try {
        const empresas = await prisma.empresa.findMany({
            orderBy: { id: "asc" },
        });

        return res.status(200).json({ success: true, data: empresas });
    } catch (error) {
        console.error("Error en getEmpresas:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const createEmpresa = async (req: Request, res: Response) => {
    try {
        const { nombre, estado = true } = req.body;

        if (!nombre) {
            return res.status(400).json({ success: false, message: "nombre es requerido" });
        }

        const empresa = await prisma.empresa.create({
            data: { nombre, estado },
        });

        return res.status(201).json({ success: true, data: empresa });
    } catch (error) {
        console.error("Error en createEmpresa:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const updateEmpresa = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: "ID inválido" });
        }

        const existing = await prisma.empresa.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ success: false, message: "Empresa no encontrada" });
        }

        const { nombre, estado } = req.body;

        const data: Record<string, any> = {};
        if (nombre !== undefined) data.nombre = nombre;
        if (estado !== undefined) data.estado = estado;

        const empresa = await prisma.empresa.update({ where: { id }, data });

        return res.status(200).json({ success: true, data: empresa });
    } catch (error) {
        console.error("Error en updateEmpresa:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};

export const desactivarEmpresa = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: "ID inválido" });
        }

        const existing = await prisma.empresa.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ success: false, message: "Empresa no encontrada" });
        }

        const empresa = await prisma.empresa.update({
            where: { id },
            data: { estado: false },
        });

        return res.status(200).json({ success: true, data: empresa });
    } catch (error) {
        console.error("Error en desactivarEmpresa:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
};
