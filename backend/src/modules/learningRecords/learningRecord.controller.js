import {
  addLearningRecord,
  editLearningRecord,
  getAllLearningRecords,
  getLearningRecordById,
} from "./learningRecord.service.js";

const MAX_BIGINT = 9223372036854775807n;
const isValidId = (id) => {
  if (typeof id !== "string" || !/^\d+$/.test(id)) return false;
  const value = BigInt(id);
  return value > 0n && value <= MAX_BIGINT;
};
const isRequestBody = (body) => body !== null && typeof body === "object" && !Array.isArray(body);
const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const isValidNotes = (notes) => typeof notes === "string" && notes.trim().length > 0;
const isAllowedFields = (body, fields) => Object.keys(body).every((field) => fields.includes(field));

const validateQuery = (query) => {
  if (!isAllowedFields(query, ["schedule_id", "student_id", "from", "to"])) return false;
  if (query.schedule_id !== undefined && !isValidId(query.schedule_id)) return false;
  if (query.student_id !== undefined && !isValidId(query.student_id)) return false;
  if (query.from !== undefined && !isValidDate(query.from)) return false;
  if (query.to !== undefined && !isValidDate(query.to)) return false;
  return !(query.from !== undefined && query.to !== undefined && query.from > query.to);
};

export const getLearningRecords = async (req, res, next) => {
  try {
    if (!validateQuery(req.query)) return res.status(400).json({ success: false, message: "Invalid learning record query parameters." });
    const records = await getAllLearningRecords(req.query);
    return res.status(200).json({ success: true, data: { learning_records: records } });
  } catch (error) { next(error); }
};

export const getLearningRecord = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: "Learning record ID must be a positive integer." });
    const record = await getLearningRecordById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: "Learning record not found." });
    return res.status(200).json({ success: true, data: { learning_record: record } });
  } catch (error) { next(error); }
};

export const createLearningRecord = async (req, res, next) => {
  try {
    const body = req.body;
    if (!isRequestBody(body) || Object.keys(body).length !== 3 || !isAllowedFields(body, ["schedule_id", "student_id", "notes"]) || !isValidId(body.schedule_id) || !isValidId(body.student_id) || !isValidNotes(body.notes)) {
      return res.status(400).json({ success: false, message: "Valid schedule_id, student_id, and notes are required." });
    }
    const record = await addLearningRecord({ schedule_id: body.schedule_id, student_id: body.student_id, notes: body.notes.trim() });
    if (record?.scheduleNotFound) return res.status(404).json({ success: false, message: "Schedule not found." });
    if (record?.studentNotFound) return res.status(404).json({ success: false, message: "Student not found." });
    if (record?.notMember) return res.status(409).json({ success: false, message: "Student is not a member of the schedule class." });
    return res.status(201).json({ success: true, data: { learning_record: record } });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ success: false, message: "A learning record already exists for this student and schedule." });
    if (error.code === "23503") return res.status(409).json({ success: false, message: "Learning record references an invalid resource." });
    next(error);
  }
};

export const updateLearningRecord = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id) || !isRequestBody(req.body) || Object.keys(req.body).length !== 1 || !isAllowedFields(req.body, ["notes"]) || !isValidNotes(req.body.notes)) {
      return res.status(400).json({ success: false, message: "Valid notes are required." });
    }
    const record = await editLearningRecord(req.params.id, req.body.notes.trim());
    if (!record) return res.status(404).json({ success: false, message: "Learning record not found." });
    return res.status(200).json({ success: true, data: { learning_record: record } });
  } catch (error) { next(error); }
};
