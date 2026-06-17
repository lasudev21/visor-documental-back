import { Router } from "express";

import { authMiddleware } from "../middlewares/auth.middleware";
import { getArbolDocumental, getDocumentos, getInitialData } from "../controllers/gestor-documental.controller";

const gestorDocumental = Router();

gestorDocumental.use(authMiddleware);

gestorDocumental.get("/", getInitialData);
gestorDocumental.post("/arbol", getArbolDocumental);
gestorDocumental.post("/documentos", getDocumentos);


export default gestorDocumental;
