import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getInitialData = async (_req: Request, res: Response) => {
    try {
        const empresas = await prisma.empresa.findMany({
            select: { id: true, nombre: true, estado: true },
        });

        return res.status(200).json({ success: true, data: empresas });
    } catch (error) {
        console.error("Error en getInitialData:", error);
        return res.status(500).json({
            success: false,
            message: "Error interno del servidor",
            details: error instanceof Error ? error.message : String(error)
        });
    }
}

type CarpetaPlana = {
    id: number;
    empresaId: number;
    nombre: string;
    ruta: string;
    nivel: string | null;
    padreId: number | null;
    valorNumerico: number | null;
    fechaCreacion: Date;
    _count: { archivos: number };
};

type CarpetaNodo = {
    id: number;
    nombre: string;
    nivel: string | null;
    archivos: number;
    hijos?: CarpetaNodo[];
};

const buildTree = (carpetas: CarpetaPlana[], padreId: number | null = null): CarpetaNodo[] => {
    return carpetas
        .filter((c) => c.padreId === padreId)
        .map((c) => {
            const hijos = buildTree(carpetas, c.id);
            const nodo: CarpetaNodo = { id: c.id, nombre: c.nombre, nivel: c.nivel, archivos: c._count.archivos };
            if (hijos.length > 0) nodo.hijos = hijos;
            return nodo;
        });
};

export const getArbolDocumental = async (req: Request, res: Response) => {
    try {
        const { empresaId } = req.body;

        if (!empresaId || isNaN(Number(empresaId))) {
            return res.status(400).json({ success: false, message: "empresaId es requerido" });
        }

        const carpetas = await prisma.carpeta.findMany({
            where: { empresaId: Number(empresaId) },
            include: {
                _count: { select: { archivos: true } }
            },
            orderBy: { valorNumerico: "asc" },
        });

        const arbol = buildTree(carpetas as CarpetaPlana[]);

        return res.status(200).json({ success: true, data: arbol });
    } catch (error) {
        console.error("Error en getArbolDocumental:", error);
        return res.status(500).json({
            success: false,
            message: "Error interno del servidor",
            details: error instanceof Error ? error.message : String(error)
        });
    }
}

export const getDocumentos = async (req: Request, res: Response) => {
    try {
        const { carpetaId, empresaId } = req.body;

        const documentos = await prisma.archivo.findMany({
            where: { carpetaId: Number(carpetaId), empresaId: Number(empresaId) },
        });

        const data = documentos.map((d) => ({ ...d, tamanoBytes: d.tamanoBytes.toString() }));

        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Error en getDocumentos:", error);
        return res.status(500).json({
            success: false,
            message: "Error interno del servidor",
            details: error instanceof Error ? error.message : String(error)
        });
    }
}

