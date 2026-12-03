import PDFDocument from "pdfkit";
import { findLearningReport } from "./report.repository.js";

const buildPdf = (report, from, to) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 50,
        bottom: 50,
        left: 50,
        right: 50,
      },
    });

    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.font("Helvetica-Bold").fontSize(16).text("EduLearn Learning Report");

    doc.moveDown();

    doc
      .font("Helvetica")
      .fontSize(10)
      .text(`Student: ${report.student.full_name}`)
      .text(`Education level: ${report.student.education_level}`)
      .text(`Period: ${from} to ${to}`);

    doc.moveDown();

    if (report.records.length === 0) {
      doc.text("No learning records found for this period.");
    } else {
      for (const record of report.records) {
        doc
          .font("Helvetica-Bold")
          .text(
            `${record.schedule_date} | ${record.class_name} | ${record.subject_name}`,
          );

        doc
          .font("Helvetica")
          .text(`Time: ${record.start_time}-${record.end_time}`)
          .text(`Notes: ${record.notes}`);

        doc.moveDown();
      }
    }

    doc.end();
  });

export const getLearningReport = async (studentId, from, to) => {
  const report = await findLearningReport(studentId, from, to);
  if (!report) return null;

  return {
    pdf: await buildPdf(report, from, to),
    fileName: `learning-report-${studentId}-${from}-to-${to}.pdf`,
  };
};
