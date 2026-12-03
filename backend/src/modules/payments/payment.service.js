import {
  createPayment,
  findAllPayments,
  findPaymentById,
  updatePaymentById,
  cancelPaymentById,
} from "./payment.repository.js";

export const getAllPayments = async (options) => findAllPayments(options);
export const getPaymentById = async (id) => findPaymentById(id);
export const addPayment = async (data) => createPayment(data);
export const editPayment = async (id, paymentDate) =>
  updatePaymentById(id, paymentDate);
export const cancelPayment = async (id) => cancelPaymentById(id);
