import {
    Router
} from "express";
import * as controller from "../../controller/client/news.controller.js";

const newsClientRouter = Router();

newsClientRouter.get("/", controller.getAllNews);

newsClientRouter.get("/:id", controller.getByIdNews);


export default newsClientRouter;