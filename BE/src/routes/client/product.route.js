import { Router } from "express";
import * as controller from "../../controller/client/product.controller.js";

const productClientRouter = Router();

productClientRouter.get("/featured", controller.getFeaturedProducts);
productClientRouter.get("/", controller.getActiveProducts);
productClientRouter.get("/:id", controller.getProductById);
export default productClientRouter;
