import { Router } from "express";
import * as controller from "../../controller/client/payment.controller.js";

const paymentRouter = Router();

paymentRouter.post("/momo/create", controller.createMoMoPayment);
paymentRouter.post("/momo/ipn", controller.momoIPN);
paymentRouter.post("/momo/verify", controller.momoReturn);

export default paymentRouter;