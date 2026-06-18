import { Router } from "express";
import * as controller from "../../controller/admin/contact.controller.js"
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";
const contactRouter = Router();

contactRouter.use(authMiddleware)

contactRouter.get("/", controller.getContact)

contactRouter.put("/update/:id", uploadSingleImage.single("logo"), controller.updateContact)


export default contactRouter;