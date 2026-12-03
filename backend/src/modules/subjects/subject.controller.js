import {
  addSubject,
  getAllSubjects,
  getSubjectById,
  editSubject,
  removeSubject,
} from "./subject.service.js";

const isValidSubjectId = (id) => {
  if (!/^\d+$/.test(id)) return false;
  const subjectId = BigInt(id);
  return subjectId > 0n && subjectId <= 9223372036854775807n;
};

const isRequestBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);

const isValidSubjectName = (name) =>
  typeof name === "string" &&
  name.trim().length > 0 &&
  name.trim().length <= 100;

const hasOnlyName = (body) =>
  Object.keys(body).every((field) => field === "name");

export const createSubject = async (req, res, next) => {
  try {
    if (
      !isRequestBody(req.body) ||
      !hasOnlyName(req.body) ||
      !isValidSubjectName(req.body.name)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid subject name is required.",
      });
    }

    const subject = await addSubject({ name: req.body.name.trim() });
    return res.status(201).json({ success: true, data: subject });
  } catch (error) {
    next(error);
  }
};

export const getSubjects = async (req, res, next) => {
  try {
    if (Object.keys(req.query).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Subject query parameters are not supported.",
      });
    }

    const subjects = await getAllSubjects();
    return res.status(200).json({ success: true, data: subjects });
  } catch (error) {
    next(error);
  }
};

export const getSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidSubjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Subject ID must be a positive integer.",
      });
    }

    const subject = await getSubjectById(id);
    if (!subject) {
      return res
        .status(404)
        .json({ success: false, message: "Subject not found." });
    }

    return res.status(200).json({ success: true, data: subject });
  } catch (error) {
    next(error);
  }
};

export const updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidSubjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Subject ID must be a positive integer.",
      });
    }

    if (
      !isRequestBody(req.body) ||
      Object.keys(req.body).length !== 1 ||
      !hasOnlyName(req.body) ||
      !isValidSubjectName(req.body.name)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid subject name is required.",
      });
    }

    const subject = await editSubject(id, { name: req.body.name.trim() });
    if (!subject) {
      return res
        .status(404)
        .json({ success: false, message: "Subject not found." });
    }

    return res.status(200).json({ success: true, data: subject });
  } catch (error) {
    next(error);
  }
};

export const deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidSubjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Subject ID must be a positive integer.",
      });
    }

    const subject = await removeSubject(id);
    if (!subject) {
      return res
        .status(404)
        .json({ success: false, message: "Subject not found." });
    }

    return res.status(200).json({ success: true, data: subject });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Subject cannot be deleted while related classes exist.",
      });
    }

    next(error);
  }
};
