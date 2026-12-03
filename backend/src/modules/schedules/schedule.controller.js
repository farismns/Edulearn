import {
  addSchedule,
  editSchedule,
  getAllSchedules,
  getScheduleById,
  removeSchedule,
} from "./schedule.service.js";

const MAX_BIGINT = 9223372036854775807n;
const STATUSES = ["scheduled", "completed", "cancelled"];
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
const timeToSeconds = (value) => {
  if (typeof value !== "string" || !/^\d{2}:\d{2}(:\d{2})?$/.test(value))
    return null;
  const parts = value.split(":").map(Number);
  if (parts[0] > 23 || parts[1] > 59 || (parts[2] ?? 0) > 59) return null;
  return parts[0] * 3600 + parts[1] * 60 + (parts[2] ?? 0);
};
const isAllowedFields = (body, fields) =>
  Object.keys(body).every((field) => fields.includes(field));

const validateTimeRange = (startTime, endTime) => {
  const start = timeToSeconds(startTime);
  const end = timeToSeconds(endTime);
  return start !== null && end !== null && end > start;
};

const validateFilters = (query) => {
  if (!isAllowedFields(query, ["class_id", "status", "from", "to"]))
    return false;
  if (query.class_id !== undefined && !isValidId(query.class_id)) return false;
  if (query.status !== undefined && !STATUSES.includes(query.status))
    return false;
  if (query.from !== undefined && !isValidDate(query.from)) return false;
  if (query.to !== undefined && !isValidDate(query.to)) return false;
  if (
    query.from !== undefined &&
    query.to !== undefined &&
    query.from > query.to
  )
    return false;
  return true;
};

export const getSchedules = async (req, res, next) => {
  try {
    if (!validateFilters(req.query))
      return res
        .status(400)
        .json({
          success: false,
          message: "Invalid schedule query parameters.",
        });
    const schedules = await getAllSchedules(req.query);
    return res.status(200).json({ success: true, data: { schedules } });
  } catch (error) {
    next(error);
  }
};

export const getSchedule = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id))
      return res
        .status(400)
        .json({
          success: false,
          message: "Schedule ID must be a positive integer.",
        });
    const schedule = await getScheduleById(req.params.id);
    if (!schedule)
      return res
        .status(404)
        .json({ success: false, message: "Schedule not found." });
    return res.status(200).json({ success: true, data: { schedule } });
  } catch (error) {
    next(error);
  }
};

export const createSchedule = async (req, res, next) => {
  try {
    const body = req.body;
    const fields = [
      "class_id",
      "schedule_date",
      "start_time",
      "end_time",
      "status",
    ];
    if (
      !isRequestBody(body) ||
      Object.keys(body).some((field) => !fields.includes(field)) ||
      !isValidId(body.class_id) ||
      !isValidDate(body.schedule_date) ||
      !validateTimeRange(body.start_time, body.end_time) ||
      (body.status !== undefined && !STATUSES.includes(body.status))
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid schedule data." });
    }
    const schedule = await addSchedule(body);
    if (schedule?.classNotFound)
      return res
        .status(404)
        .json({ success: false, message: "Class not found." });
    return res.status(201).json({ success: true, data: { schedule } });
  } catch (error) {
    if (error.code === "23503")
      return res
        .status(409)
        .json({
          success: false,
          message: "Schedule references an invalid class.",
        });
    if (error.code === "23514")
      return res
        .status(400)
        .json({ success: false, message: "Schedule time range is invalid." });
    next(error);
  }
};

export const updateSchedule = async (req, res, next) => {
  try {
    const body = req.body;
    const fields = [
      "class_id",
      "schedule_date",
      "start_time",
      "end_time",
      "status",
    ];
    if (
      !isValidId(req.params.id) ||
      !isRequestBody(body) ||
      Object.keys(body).length === 0 ||
      !isAllowedFields(body, fields) ||
      (body.class_id !== undefined && !isValidId(body.class_id)) ||
      (body.schedule_date !== undefined && !isValidDate(body.schedule_date)) ||
      (body.start_time !== undefined &&
        timeToSeconds(body.start_time) === null) ||
      (body.end_time !== undefined && timeToSeconds(body.end_time) === null) ||
      (body.status !== undefined && !STATUSES.includes(body.status))
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Invalid schedule fields to update.",
        });
    }
    const existing = await getScheduleById(req.params.id);
    if (!existing)
      return res
        .status(404)
        .json({ success: false, message: "Schedule not found." });
    const data = { ...body };
    if (data.start_time !== undefined || data.end_time !== undefined) {
      if (
        !validateTimeRange(
          data.start_time ?? existing.start_time,
          data.end_time ?? existing.end_time,
        )
      )
        return res
          .status(400)
          .json({
            success: false,
            message: "End time must be greater than start time.",
          });
    }
    const schedule = await editSchedule(req.params.id, data);
    return res.status(200).json({ success: true, data: { schedule } });
  } catch (error) {
    if (error.code === "23503")
      return res
        .status(409)
        .json({
          success: false,
          message: "Schedule references an invalid class.",
        });
    if (error.code === "23514")
      return res
        .status(400)
        .json({ success: false, message: "Schedule time range is invalid." });
    next(error);
  }
};

export const deleteSchedule = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id))
      return res
        .status(400)
        .json({
          success: false,
          message: "Schedule ID must be a positive integer.",
        });
    const schedule = await removeSchedule(req.params.id);
    if (!schedule)
      return res
        .status(404)
        .json({ success: false, message: "Schedule not found." });
    return res.status(200).json({ success: true, data: { schedule } });
  } catch (error) {
    if (error.code === "23503")
      return res
        .status(409)
        .json({
          success: false,
          message: "Schedule cannot be deleted while related records exist.",
        });
    next(error);
  }
};
