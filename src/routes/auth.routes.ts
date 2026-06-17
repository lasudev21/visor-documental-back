import { Router } from "express";
import { login, validateSesion } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const authRouter = Router();

authRouter.post("/login", login);
authRouter.get("/validate", authMiddleware, validateSesion);


export default authRouter;