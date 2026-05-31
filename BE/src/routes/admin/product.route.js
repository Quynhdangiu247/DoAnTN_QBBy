import { Router } from "express";
import * as controller from "../../controller/admin/product.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";

const productRouter = Router();

productRouter.use(authMiddleware);
productRouter.get("/", controller.getAllProducts);
productRouter.get("/:id", controller.getProductById);
productRouter.post("/create", uploadSingleImage.single("image"), controller.createProduct);
productRouter.patch("/:id", uploadSingleImage.single("image"), controller.updateProductById);
productRouter.delete("/:id", controller.deleteProductById);

productRouter.patch("/:id/changeStatus", controller.updateProductStatus);

productRouter.patch("/:id/changeFeatured", controller.updateProductFeatured);

export default productRouter;
