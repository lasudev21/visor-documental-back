
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { JWTPayload } from "../types/auth.types";

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return secret;
};

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        // Validar campos requeridos
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username y password son requeridos",
            });
        }

        // Buscar usuario por username
        const user = await prisma.user.findUnique({
            where: { username },
            include: {
                rol: {
                    include: {
                        rolesPermisos: {
                            include: {
                                permiso: true,
                                acciones: true,
                            },
                        },
                    },
                },
                usersEmpresas: {
                    include: {
                        empresa: true,
                    },
                },
            },
        });

        // Verificar si el usuario existe
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Credenciales inválidas",
            });
        }

        // Verificar si el usuario está activo
        if (!user.estado) {
            return res.status(401).json({
                success: false,
                message: "Usuario inactivo",
            });
        }

        // Verificar la contraseña
        if (!user.password) {
            return res.status(401).json({
                success: false,
                message: "Usuario sin contraseña configurada",
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Credenciales inválidas",
            });
        }

        // Preparar datos de empresas del usuario
        const empresas = user.usersEmpresas.map((userEmpresa) => ({
            id: userEmpresa.empresa.id,
            nombre: userEmpresa.empresa.nombre,
            estado: userEmpresa.empresa.estado,
        }));

        const rolData = user.rol ? {
            id: user.rol.id,
            nombre: user.rol.nombre,
        } : null;

        // Generar token JWT
        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                tokenVersion: user.tokenVersion,
            },
            getJwtSecret(),
            { expiresIn: "24h" }
        );

        // Preparar respuesta del usuario (sin password)
        const userData = {
            id: user.id,
            nombres: user.nombres,
            apellidos: user.apellidos,
            username: user.username,
            email: user.email,
            telefono1: user.telefono1,
            estado: user.estado,
            rol: rolData,
            empresas,
        };

        // Preparar el menú basado en los permisos del rol
        const permisos = user.rol ? (() => {
            const sorted = [...user.rol.rolesPermisos].sort(
                (a, b) => (a.permiso.orden ?? 0) - (b.permiso.orden ?? 0)
            );
            return sorted
                .map(rp => ({
                    id: rp.permiso.id,
                    nombre: rp.permiso.nombre,
                    ruta: rp.permiso.ruta,
                    icono: rp.permiso.icono,
                    orden: rp.permiso.orden,
                    acciones: rp.acciones.map(a => a.accion),
                    hijos: sorted
                        .filter(child => child.permiso.permisoPadreId === rp.permiso.id)
                        .map(child => ({
                            id: child.permiso.id,
                            nombre: child.permiso.nombre,
                            ruta: child.permiso.ruta,
                            icono: child.permiso.icono,
                            orden: child.permiso.orden,
                            acciones: child.acciones.map(a => a.accion),
                        })),
                }))
                .filter(rp => rp.id !== null && sorted.find(s => s.permiso.id === rp.id)?.permiso.permisoPadreId === null);
        })() : [];

        return res.status(200).json({
            success: true,
            message: "Login exitoso",
            data: {
                user: userData,
                permisos,
                token,
            },
        });

    } catch (error) {
        console.error("Error en login:", error);
        return res.status(500).json({
            success: false,
            message: "Error interno del servidor",
        });
    }
};

export const validateSesion = async (req: Request, res: Response) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Token no proporcionado',
                isValid: false
            });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Formato de token inválido',
                isValid: false
            });
        }

        const payload = jwt.verify(token, getJwtSecret()) as JWTPayload & { userId?: number };

        const userId = Number(payload.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: "Sesión inválida",
                isValid: false
            });
        }

        const usuario = await prisma.user.findFirst({
            where: { id: userId, estado: true },
            include: {
                rol: {
                    include: {
                        rolesPermisos: {
                            include: {
                                permiso: true,
                                acciones: true,
                            },
                        },
                    },
                },
                usersEmpresas: {
                    include: {
                        empresa: true,
                    },
                },
            },
        });

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado',
                isValid: false
            });
        }

        const empresas = usuario.usersEmpresas.map((ue) => ({
            id: ue.empresa.id,
            nombre: ue.empresa.nombre,
            estado: ue.empresa.estado,
        }));

        const rolData = usuario.rol ? {
            id: usuario.rol.id,
            nombre: usuario.rol.nombre,
        } : null;

        const permisos = usuario.rol ? (() => {
            const sorted = [...usuario.rol.rolesPermisos].sort(
                (a, b) => (a.permiso.orden ?? 0) - (b.permiso.orden ?? 0)
            );
            return sorted
                .map(rp => ({
                    id: rp.permiso.id,
                    nombre: rp.permiso.nombre,
                    ruta: rp.permiso.ruta,
                    icono: rp.permiso.icono,
                    orden: rp.permiso.orden,
                    acciones: rp.acciones.map(a => a.accion),
                    hijos: sorted
                        .filter(child => child.permiso.permisoPadreId === rp.permiso.id)
                        .map(child => ({
                            id: child.permiso.id,
                            nombre: child.permiso.nombre,
                            ruta: child.permiso.ruta,
                            icono: child.permiso.icono,
                            orden: child.permiso.orden,
                            acciones: child.acciones.map(a => a.accion),
                        })),
                }))
                .filter(rp => sorted.find(s => s.permiso.id === rp.id)?.permiso.permisoPadreId === null);
        })() : [];

        return res.status(200).json({
            success: true,
            message: 'Sesión válida',
            isValid: true,
            data: {
                user: {
                    id: usuario.id,
                    nombres: usuario.nombres,
                    apellidos: usuario.apellidos,
                    username: usuario.username,
                    email: usuario.email,
                    telefono1: usuario.telefono1,
                    estado: usuario.estado,
                    rol: rolData,
                    empresas,
                },
                permisos,
            },
        });
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: 'Token inválido',
                isValid: false
            });
        }

        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                success: false,
                message: 'Token expirado',
                isValid: false
            });
        }

        return res.status(500).json({
            success: false,
            message: "Error al validar sesión",
            isValid: false
        });
    }
};