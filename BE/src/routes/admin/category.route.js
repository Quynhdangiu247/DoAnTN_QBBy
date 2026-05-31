import { Router } from "express";
import * as controller from "../../controller/admin/category.controller.js"
import { authMiddleware } from "../../middlewares/auth.middleware.js";
const categoryRouter = Router();

categoryRouter.use(authMiddleware)
//Lấy tất cả dữ liệu category
categoryRouter.get("/", controller.getAllCategories)

//Lấy dữ liệu categoory theo id
categoryRouter.get("/:id", controller.getCategoryById)

categoryRouter.delete("/:id", controller.deleteCategoryById)

categoryRouter.post("/create", controller.createCategory)

categoryRouter.patch("/:id", controller.updateCategoryById)

categoryRouter.patch("/:id/change-status", controller.changeStatusCategory)


export default categoryRouter;