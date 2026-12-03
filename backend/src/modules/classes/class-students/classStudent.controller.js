import {
  addStudentsToClass,
  editClassStudentStatus,
  getClassStudents,
  deleteClassStudent,
} from "./classStudent.service.js";

const MAX_BIGINT = 9223372036854775807n;
const isValidId = (id) => {
  if (typeof id !== "string" || !/^\d+$/.test(id)) return false;
  const value = BigInt(id);
  return value > 0n && value <= MAX_BIGINT;
};
const isRequestBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);
const isValidStatus = (status) => ["active", "inactive"].includes(status);
const isValidIdArray = (ids) =>
  Array.isArray(ids) &&
  ids.length > 0 &&
  new Set(ids).size === ids.length &&
  ids.every(isValidId);
const isAllowedFields = (body, fields) =>
  Object.keys(body).every((field) => fields.includes(field));

export const getStudents = async (req, res, next) => {
  try {
    if (
      !isValidId(req.params.classId) ||
      !isAllowedFields(req.query, ["status"]) ||
      (req.query.status !== undefined && !isValidStatus(req.query.status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid class membership query parameters.",
      });
    }
    const students = await getClassStudents(
      req.params.classId,
      req.query.status,
    );
    if (students === null)
      return res
        .status(404)
        .json({ success: false, message: "Class not found." });
    return res
      .status(200)
      .json({ success: true, data: { class_students: students } });
  } catch (error) {
    next(error);
  }
};

export const addStudents = async (req, res, next) => {
  try {
    if (
      !isValidId(req.params.classId) ||
      !isRequestBody(req.body) ||
      !isAllowedFields(req.body, ["student_ids"]) ||
      !isValidIdArray(req.body.student_ids)
    ) {
      return res.status(400).json({
        success: false,
        message: "A non-empty unique student_ids array is required.",
      });
    }
    const result = await addStudentsToClass(
      req.params.classId,
      req.body.student_ids,
    );
    if (result?.classNotFound)
      return res
        .status(404)
        .json({ success: false, message: "Class not found." });
    if (result?.studentNotFound)
      return res.status(404).json({
        success: false,
        message: "One or more students were not found.",
      });
    return res
      .status(201)
      .json({ success: true, data: { class_students: result } });
  } catch (error) {
    if (error.code === "23505")
      return res.status(409).json({
        success: false,
        message: "A student is already a member of this class.",
      });
    if (error.code === "23503")
      return res.status(409).json({
        success: false,
        message: "Class membership references an invalid resource.",
      });
    next(error);
  }
};

export const editStudentStatus = async (req, res, next) => {
  try {
    const { classId, studentId } = req.params;
    if (
      !isValidId(classId) ||
      !isValidId(studentId) ||
      !isRequestBody(req.body) ||
      Object.keys(req.body).length !== 1 ||
      !isAllowedFields(req.body, ["status"]) ||
      !isValidStatus(req.body.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid membership status is required.",
      });
    }
    const membership = await editClassStudentStatus(
      classId,
      studentId,
      req.body.status,
    );
    if (!membership)
      return res
        .status(404)
        .json({ success: false, message: "Class membership not found." });
    return res
      .status(200)
      .json({ success: true, data: { class_student: membership } });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const { classId, studentId } = req.params;
    if (!isValidId(classId) || !isValidId(studentId))
      return res.status(400).json({
        success: false,
        message: "Class and student IDs must be positive integers.",
      });
    const membership = await deleteClassStudent(classId, studentId);
    if (!membership)
      return res
        .status(404)
        .json({ success: false, message: "Class membership not found." });
    return res
      .status(200)
      .json({ success: true, data: { class_student: membership } });
  } catch (error) {
    if (error.code === "23503")
      return res.status(409).json({
        success: false,
        message:
          "Class membership cannot be deleted while related records exist.",
      });
    next(error);
  }
};
