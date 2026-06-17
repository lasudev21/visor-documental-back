import { Router } from "express";
import {
    getEmpresas,
    createEmpresa,
    updateEmpresa,
    desactivarEmpresa,
} from "../controllers/empresa.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const empresaRouter = Router();

empresaRouter.use(authMiddleware);

empresaRouter.get("/", getEmpresas);
empresaRouter.post("/", createEmpresa);
empresaRouter.put("/:id", updateEmpresa);
empresaRouter.patch("/:id/desactivar", desactivarEmpresa);

export default empresaRouter;
