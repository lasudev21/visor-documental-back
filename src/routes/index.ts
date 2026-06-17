import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import empresaRoutes from "./empresa.routes";
import gestorDocumentalRoutes from "./gestor-documental.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/usuarios", userRoutes);
router.use("/empresas", empresaRoutes);
router.use("/gestor-documental", gestorDocumentalRoutes);

export default router;