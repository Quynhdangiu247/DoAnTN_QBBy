import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import * as controller from "../../controller/admin/table.controller.js";

const tableRouter = Router();

tableRouter.use(authMiddleware);

tableRouter.get("/", controller.getAllTables);
tableRouter.get("/:id", controller.getTableById);
tableRouter.post("/create", controller.createTable);
tableRouter.delete("/:id", controller.deleteTable);

tableRouter.patch("/:id/change-status", controller.changeTableStatus);
tableRouter.patch("/:id/toggle-active", controller.toggleActiveTable);

tableRouter.get("/:id/qr", controller.getTableQR);

export default tableRouter;
