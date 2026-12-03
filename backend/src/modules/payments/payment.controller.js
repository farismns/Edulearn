import {
  addPayment,
  cancelPayment,
  editPayment,
  getAllPayments,
  getPaymentById,
} from "./payment.service.js";

const MAX_BIGINT = 9223372036854775807n;
const isValidId = (id) => {
  if (typeof id !== "string" || !/^\d+$/.test(id)) return false;
  const value = BigInt(id);
  return value > 0n && value <= MAX_BIGINT;
};
const isRequestBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);
const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};
const isAllowedFields = (body, fields) =>
  Object.keys(body).every((field) => fields.includes(field));

const validateQuery = (query) => {
  if (!isAllowedFields(query, ["class_student_id", "from", "to"])) return false;
  if (
    query.class_student_id !== undefined &&
    !isValidId(query.class_student_id)
  )
    return false;
  if (query.from !== undefined && !isValidDate(query.from)) return false;
  if (query.to !== undefined && !isValidDate(query.to)) return false;
  return !(
    query.from !== undefined &&
    query.to !== undefined &&
    query.from > query.to
  );
};

export const getPayments = async (req, res, next) => {
  try {
    if (!validateQuery(req.query))
      return res
        .status(400)
        .json({ success: false, message: "Invalid payment query parameters." });
    const payments = await getAllPayments(req.query);
    return res.status(200).json({ success: true, data: { payments } });
  } catch (error) {
    next(error);
  }
};

export const getPayment = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({
        success: false,
        message: "Payment ID must be a positive integer.",
      });
    const payment = await getPaymentById(req.params.id);
    if (!payment)
      return res
        .status(404)
        .json({ success: false, message: "Payment not found." });
    return res.status(200).json({ success: true, data: { payment } });
  } catch (error) {
    next(error);
  }
};

export const createPayment = async (req, res, next) => {
  try {
    const body = req.body;
    if (
      !isRequestBody(body) ||
      Object.keys(body).length !== 2 ||
      !isAllowedFields(body, ["class_student_id", "payment_date"]) ||
      !isValidId(body.class_student_id) ||
      !isValidDate(body.payment_date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid class_student_id and payment_date are required.",
      });
    }
    const payment = await addPayment(body);
    if (payment?.membershipNotFound)
      return res
        .status(404)
        .json({ success: false, message: "Class membership not found." });
    return res.status(201).json({ success: true, data: { payment } });
  } catch (error) {
    if (error.code === "23503")
      return res.status(409).json({
        success: false,
        message: "Payment references an invalid class membership.",
      });
    next(error);
  }
};

export const updatePayment = async (req, res, next) => {
  try {
    if (
      !isValidId(req.params.id) ||
      !isRequestBody(req.body) ||
      Object.keys(req.body).length !== 1 ||
      !isAllowedFields(req.body, ["payment_date"]) ||
      !isValidDate(req.body.payment_date)
    ) {
      return res
        .status(400)
        .json({ success: false, message: "A valid payment_date is required." });
    }
    const payment = await editPayment(req.params.id, req.body.payment_date);
    if (!payment)
      return res
        .status(404)
        .json({ success: false, message: "Payment not found." });
    return res.status(200).json({ success: true, data: { payment } });
  } catch (error) {
    next(error);
  }
};

export const cancelPaymentHandler = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Payment ID must be a positive integer.",
      });
    }

    const payment = await cancelPayment(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { payment },
    });
  } catch (error) {
    next(error);
  }
};
