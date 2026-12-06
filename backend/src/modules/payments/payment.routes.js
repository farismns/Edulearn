import { Router } from "express";
import {
  createPayment,
  getPayment,
  getPayments,
  updatePayment,
} from "./payment.controller.js";

const paymentRouter = Router();
paymentRouter.get("/", getPayments);
paymentRouter.post("/", createPayment);
paymentRouter.get("/:id", getPayment);
paymentRouter.patch("/:id", updatePayment);

export default paymentRouter;
