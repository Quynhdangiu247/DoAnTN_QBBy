import { Router } from "express";
import * as controller from "../../controller/client/category.controller.js";

const categoryClientRouter = Router();

categoryClientRouter.get("/", controller.getAllCategories);

export default categoryClientRouter;
