import { Router } from "express";
import * as controller from "../../controller/admin/topping.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";

const toppingRouter = Router();

toppingRouter.use(authMiddleware);
toppingRouter.get("/", controller.getAllToppings);

toppingRouter.get("/:id", controller.getToppingById);

toppingRouter.post(
  "/create",
  uploadSingleImage.single("image"),
  controller.createTopping
);

toppingRouter.patch("/:id", uploadSingleImage.single("image"), controller.updateToppingById);

toppingRouter.delete("/:id", controller.deleteToppingById);

toppingRouter.patch("/:id/out-of-stock", controller.updateToppingIsOutOfStock);


export default toppingRouter;
