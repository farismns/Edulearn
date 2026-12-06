import PDFDocument from "pdfkit";
import { findLearningReport } from "./report.repository.js";

const PAGE = {
  marginLeft: 48,
  marginRight: 48,
  contentTop: 94,
  contentBottom: 744,
};
const COLORS = {
  ink: "#0F172A",
  secondary: "#475569",
  muted: "#64748B",
  border: "#E2E8F0",
  surface: "#F8FAFC",
  blue: "#1D4ED8",
  blueSoft: "#EFF6FF",
};

const pageHeader = (doc) => {
  doc.save();
  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(COLORS.blue)
    .text("EDULEARN", PAGE.marginLeft, 34, { continued: true });
  doc
    .font("Helvetica")
    .fillColor(COLORS.muted)
    .text("  /  LEARNING REPORT", { continued: false });
  doc
    .moveTo(PAGE.marginLeft, 57)
    .lineTo(doc.page.width - PAGE.marginRight, 57)
    .lineWidth(0.7)
    .strokeColor(COLORS.border)
    .stroke();
  doc.restore();
  doc.x = PAGE.marginLeft;
  doc.y = PAGE.contentTop;
};

const drawStudentSummary = (doc, report, from, to) => {
  const x = PAGE.marginLeft;
  const width = doc.page.width - PAGE.marginLeft - PAGE.marginRight;
  const y = doc.y;
  const height = 90;
  doc
    .roundedRect(x, y, width, height, 8)
    .fillAndStroke(COLORS.surface, COLORS.border);

  const col = (width - 40) / 2;
  const textY = y + 13;
  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text("STUDENT", x + 16, textY);
  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(COLORS.ink)
    .text(report.student.full_name, x + 16, textY + 13, {
      width: col,
      height: 30,
      ellipsis: true,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text("EDUCATION LEVEL", x + 24 + col, textY);
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(COLORS.ink)
    .text(report.student.education_level, x + 24 + col, textY + 15, {
      width: col,
      height: 28,
      ellipsis: true,
    });

  doc
    .moveTo(x + 16, y + 53)
    .lineTo(x + width - 16, y + 53)
    .lineWidth(0.6)
    .strokeColor(COLORS.border)
    .stroke();
  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text("REPORT PERIOD", x + 16, y + 64);
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.ink)
    .text(`${from}  to  ${to}`, x + 116, y + 63);
  doc.y = y + height + 23;
  doc.x = x;
};

const drawLearningRecord = (doc, record, index) => {
  const x = PAGE.marginLeft;
  const width = doc.page.width - PAGE.marginLeft - PAGE.marginRight;
  const date = String(record.schedule_date).slice(0, 10);
  const start = String(record.start_time).slice(0, 5);
  const end = String(record.end_time).slice(0, 5);
  const heading = `${record.class_name}  /  ${record.subject_name}`;
  const headingHeight = doc.heightOfString(heading, {
    width,
    font: "Helvetica-Bold",
    fontSize: 12,
  });
  const notes = String(record.notes ?? "").trim();

  if (doc.y + 66 + headingHeight > PAGE.contentBottom) doc.addPage();
  const y = doc.y;
  doc.roundedRect(x, y, 4, 36, 2).fill(COLORS.blue);
  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(COLORS.blue)
    .text(`SESSION ${String(index + 1).padStart(2, "0")}`, x + 14, y + 1);
  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(COLORS.ink)
    .text(heading, x + 14, y + 13, { width: width - 14 });
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.secondary)
    .text(`${date}    |    ${start} - ${end}`, x + 14, y + 31, {
      width: width - 14,
    });
  doc.y = y + Math.max(50, 40 + headingHeight);

  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text("LEARNING NOTES", x + 14, doc.y, { lineBreak: false });
  doc.y += 13;
  writeNotes(doc, notes || "No notes provided.", x + 14, width - 22);
  doc.x = x;
  doc.moveDown(0.9);
  doc
    .moveTo(x, doc.y)
    .lineTo(x + width, doc.y)
    .lineWidth(0.6)
    .strokeColor(COLORS.border)
    .stroke();
  doc.y += 15;
};

const noteTextOptions = {
  width: 1,
  font: "Helvetica",
  fontSize: 10,
  lineGap: 3,
  paragraphGap: 3,
};
const writeNotes = (doc, text, x, width) => {
  const words = text.split(/\s+/).filter(Boolean);
  while (words.length) {
    let available = PAGE.contentBottom - doc.y;
    if (available < 18) {
      doc.addPage();
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text("LEARNING NOTES - CONTINUED", x, doc.y, { lineBreak: false });
      doc.y += 16;
      available = PAGE.contentBottom - doc.y;
    }
    let low = 1;
    let high = words.length;
    let fit = 0;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const candidate = words.slice(0, middle).join(" ");
      const height = doc.heightOfString(candidate, {
        ...noteTextOptions,
        width,
      });
      if (height <= available - 2) {
        fit = middle;
        low = middle + 1;
      } else {
        high = middle - 1;
      }
    }
    if (fit === 0) {
      doc.addPage();
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text("LEARNING NOTES - CONTINUED", x, doc.y, { lineBreak: false });
      doc.y += 16;
      continue;
    }
    const segment = words.splice(0, fit).join(" ");
    const height = doc.heightOfString(segment, { ...noteTextOptions, width });
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(COLORS.ink)
      .text(segment, x, doc.y, {
        width,
        lineGap: 3,
        paragraphGap: 3,
        lineBreak: false,
      });
    doc.y += height;
    doc.x = x;
  }
};

export const buildLearningReportPdf = (report, from, to) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: PAGE.contentTop,
        bottom: 58,
        left: PAGE.marginLeft,
        right: PAGE.marginRight,
      },
      bufferPages: true,
      info: { Title: "EduLearn Learning Report", Author: "EduLearn" },
    });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.on("pageAdded", () => pageHeader(doc));

    pageHeader(doc);
    doc
      .font("Helvetica-Bold")
      .fontSize(22)
      .fillColor(COLORS.ink)
      .text("Learning Report", { lineGap: 2 });
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(COLORS.secondary)
      .text("A summary of recorded learning sessions for the selected period.");
    doc.moveDown(1.2);
    drawStudentSummary(doc, report, from, to);

    const count = report.records.length;
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor(COLORS.ink)
      .text("Learning History", { continued: true });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLORS.muted)
      .text(`   ${count} ${count === 1 ? "record" : "records"}`);
    doc.moveDown(0.7);

    if (count === 0) {
      const x = PAGE.marginLeft;
      const width = doc.page.width - PAGE.marginLeft - PAGE.marginRight;
      const y = doc.y;
      doc
        .roundedRect(x, y, width, 58, 7)
        .fillAndStroke(COLORS.blueSoft, COLORS.border);
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(COLORS.ink)
        .text("No learning records for this period", x + 16, y + 13);
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(COLORS.secondary)
        .text(
          "Try another date range to include saved learning notes.",
          x + 16,
          y + 31,
        );
    } else {
      report.records.forEach((record, index) =>
        drawLearningRecord(doc, record, index),
      );
    }

    const pages = doc.bufferedPageRange();
    for (let page = pages.start; page < pages.start + pages.count; page += 1) {
      doc.switchToPage(page);
      const y = doc.page.height - 68;
      doc
        .moveTo(PAGE.marginLeft, y - 9)
        .lineTo(doc.page.width - PAGE.marginRight, y - 9)
        .lineWidth(0.6)
        .strokeColor(COLORS.border)
        .stroke();
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text("EduLearn  |  Learning Report", PAGE.marginLeft, y, {
          width: 270,
          lineBreak: false,
        });
      doc.text(
        `Page ${page - pages.start + 1} of ${pages.count}`,
        PAGE.marginLeft,
        y,
        {
          width: doc.page.width - PAGE.marginLeft - PAGE.marginRight,
          align: "right",
          lineBreak: false,
        },
      );
    }
    doc.end();
  });

export const getLearningReport = async (studentId, from, to) => {
  const report = await findLearningReport(studentId, from, to);
  if (!report) return null;

  return {
    pdf: await buildLearningReportPdf(report, from, to),
    fileName: `learning-report-${studentId}-${from}-to-${to}.pdf`,
  };
};
