import { Router } from "express";
import * as controller from "../../controller/client/table.controller.js";

const tableClientRouter = Router();

tableClientRouter.get("/:slug", controller.getTableBySlug);

export default tableClientRouter;
