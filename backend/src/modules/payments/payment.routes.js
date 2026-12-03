import { Router } from "express";
import {
  createPayment,
  getPayment,
  getPayments,
  updatePayment,
  cancelPaymentHandler,
} from "./payment.controller.js";

const paymentRouter = Router();
paymentRouter.get("/", getPayments);
paymentRouter.post("/", createPayment);
paymentRouter.get("/:id", getPayment);
paymentRouter.patch("/:id", updatePayment);
paymentRouter.patch("/:id/cancel", cancelPaymentHandler);

export default paymentRouter;
