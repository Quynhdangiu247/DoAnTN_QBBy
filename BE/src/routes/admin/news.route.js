import { Router } from "express";
import * as controller from "../../controller/admin/news.controller.js"
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";

const newsRouter = Router();

newsRouter.use(authMiddleware)

newsRouter.get("/", controller.getAllNews)

newsRouter.get("/:id", controller.getNewsById)

newsRouter.post("/create",uploadSingleImage.single("thumbnail"), controller.createNews)

newsRouter.put("/update/:id",uploadSingleImage.single("thumbnail"), controller.updateNewsById)

newsRouter.delete("/delete/:id", controller.deleteNews)


export default newsRouter;