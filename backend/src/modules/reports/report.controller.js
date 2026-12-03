import { getLearningReport as createLearningReport } from "./report.service.js";

const MAX_BIGINT = 9223372036854775807n;
const isValidId = (id) => {
  if (typeof id !== "string" || !/^\d+$/.test(id)) return false;
  const value = BigInt(id);
  return value > 0n && value <= MAX_BIGINT;
};
const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const getLearningReport = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { from, to } = req.query;
    if (!isValidId(studentId) || !isValidDate(from) || !isValidDate(to) || from > to) {
      return res.status(400).json({ success: false, message: "A valid student ID and date range are required." });
    }

    const report = await createLearningReport(studentId, from, to);
    if (!report) return res.status(404).json({ success: false, message: "Student not found." });

    res.status(200);
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename="${report.fileName}"`);
    return res.send(report.pdf);
  } catch (error) {
    next(error);
  }
};
