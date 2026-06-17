import { Router } from "express";
import {
    getUsuarios,
    getUsuarioById,
    createUsuario,
    updateUsuario,
    deleteUsuario,
} from "../controllers/user.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const userRouter = Router();

userRouter.use(authMiddleware);

userRouter.get("/", getUsuarios);
userRouter.get("/:id", getUsuarioById);
userRouter.post("/", createUsuario);
userRouter.put("/:id", updateUsuario);
userRouter.delete("/:id", deleteUsuario);

export default userRouter;
