import {
  addClass,
  editClass,
  getAllClasses,
  getClassById,
  removeClass,
} from "./class.service.js";

const MAX_BIGINT = 9223372036854775807n;
const isValidId = (id) => {
  if (typeof id !== "string" || !/^\d+$/.test(id)) return false;
  const value = BigInt(id);
  return value > 0n && value <= MAX_BIGINT;
};
const isRequestBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);
const isValidName = (name) =>
  typeof name === "string" &&
  name.trim().length > 0 &&
  name.trim().length <= 50;
const isAllowedFields = (body, fields) =>
  Object.keys(body).every((field) => fields.includes(field));

export const getClasses = async (req, res, next) => {
  try {
    if (
      !isAllowedFields(req.query, ["search"]) ||
      typeof (req.query.search ?? "") !== "string" ||
      req.query.search?.trim().length > 50
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid class query parameters." });
    }
    const classes = await getAllClasses({
      search: (req.query.search ?? "").trim(),
    });
    return res.status(200).json({ success: true, data: { classes } });
  } catch (error) {
    next(error);
  }
};

export const getClass = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id))
      return res
        .status(400)
        .json({
          success: false,
          message: "Class ID must be a positive integer.",
        });
    const classItem = await getClassById(req.params.id);
    if (!classItem)
      return res
        .status(404)
        .json({ success: false, message: "Class not found." });
    return res.status(200).json({ success: true, data: { class: classItem } });
  } catch (error) {
    next(error);
  }
};

export const createClass = async (req, res, next) => {
  try {
    if (
      !isRequestBody(req.body) ||
      Object.keys(req.body).length !== 2 ||
      !isAllowedFields(req.body, ["name", "subject_id"]) ||
      !isValidName(req.body.name) ||
      !isValidId(req.body.subject_id)
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message: "A valid name and subject_id are required.",
        });
    }
    const classItem = await addClass({
      name: req.body.name.trim(),
      subject_id: req.body.subject_id,
    });
    if (classItem?.invalidSubject)
      return res
        .status(404)
        .json({ success: false, message: "Subject not found." });
    return res.status(201).json({ success: true, data: { class: classItem } });
  } catch (error) {
    if (error.code === "23503")
      return res
        .status(409)
        .json({
          success: false,
          message: "Class references an invalid subject.",
        });
    next(error);
  }
};

export const updateClass = async (req, res, next) => {
  try {
    if (
      !isValidId(req.params.id) ||
      !isRequestBody(req.body) ||
      Object.keys(req.body).length === 0 ||
      !isAllowedFields(req.body, ["name", "subject_id"]) ||
      (req.body.name !== undefined && !isValidName(req.body.name)) ||
      (req.body.subject_id !== undefined && !isValidId(req.body.subject_id))
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Provide valid class fields to update.",
        });
    }
    const data = { ...req.body };
    if (data.name !== undefined) data.name = data.name.trim();
    const classItem = await editClass(req.params.id, data);
    if (!classItem)
      return res
        .status(404)
        .json({ success: false, message: "Class not found." });
    if (classItem.invalidSubject)
      return res
        .status(404)
        .json({ success: false, message: "Subject not found." });
    return res.status(200).json({ success: true, data: { class: classItem } });
  } catch (error) {
    if (error.code === "23503")
      return res
        .status(409)
        .json({
          success: false,
          message: "Class references an invalid subject.",
        });
    next(error);
  }
};

export const deleteClass = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id))
      return res
        .status(400)
        .json({
          success: false,
          message: "Class ID must be a positive integer.",
        });
    const classItem = await removeClass(req.params.id);
    if (!classItem)
      return res
        .status(404)
        .json({ success: false, message: "Class not found." });
    return res.status(200).json({ success: true, data: { class: classItem } });
  } catch (error) {
    if (error.code === "23503")
      return res
        .status(409)
        .json({
          success: false,
          message: "Class cannot be deleted while related records exist.",
        });
    next(error);
  }
};
