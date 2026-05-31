import { Router } from "express";
import * as controller from "../../controller/client/order.controller.js";

const orderClientRouter = Router();

orderClientRouter.post("/create", controller.createOrder);
orderClientRouter.get("/:tableId", controller.getOrdersByTableId);

export default orderClientRouter;
