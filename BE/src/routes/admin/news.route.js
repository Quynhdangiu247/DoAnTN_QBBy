import { Router } from "express";
import * as controller from "../../controller/admin/news.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";

const newsRouter = Router();

newsRouter.use(authMiddleware);

newsRouter.get("/", controller.getAllNews);
newsRouter.patch("/toggle-status/:id", controller.toggleNewsStatus);
newsRouter.post("/cleanup-images", controller.cleanupOrphanImages);
newsRouter.post(
  "/upload-image",
  uploadSingleImage.single("file"),
  controller.uploadContentImage
);
newsRouter.get("/:id", controller.getNewsById);
newsRouter.post("/create", controller.createNews);
newsRouter.put("/update/:id", controller.updateNewsById);
newsRouter.delete("/delete/:id", controller.deleteNews);

export default newsRouter;