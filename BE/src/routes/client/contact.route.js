import { Router } from "express";
import * as controller from "../../controller/client/contact.controller.js";

const contactClientRouter = Router();

contactClientRouter.get("/", controller.getAllContacts);

export default contactClientRouter;
