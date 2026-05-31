import { Router } from "express";
import * as controller from "../../controller/admin/auth.controller.js"
const authRouter = Router();

authRouter.post("/login", controller.login)

authRouter.post("/register", controller.register)

authRouter.get('/logout', controller.logout)

authRouter.post("/refresh-token", controller.refreshToken)


export default authRouter;