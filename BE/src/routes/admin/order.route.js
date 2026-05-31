import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import * as controller from "../../controller/admin/order.controller.js";

const orderRouter = Router();

orderRouter.use(authMiddleware);

orderRouter.get("/", controller.getAllOrders);
orderRouter.get("/:id", controller.getOrderById);
orderRouter.post("/create", controller.createOrder);
orderRouter.delete("/:id", controller.deleteOrder);

orderRouter.patch("/:id/order-status", controller.updateOrderStatus);
orderRouter.patch("/:id/payment-status", controller.updatePaymentStatus);

export default orderRouter;
