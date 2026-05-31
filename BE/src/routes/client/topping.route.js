import { Router } from "express";
import * as controller from "../../controller/client/topping.controller.js";

const toppingClientRouter = Router();

toppingClientRouter.get("/", controller.getAllToppings);

export default toppingClientRouter;
