import express from "express";
import cors from "cors";
import studentsRouter from "./modules/students/student.routes.js";
import subjectsRouter from "./modules/subjects/subject.routes.js";
import classesRouter from "./modules/classes/class.routes.js";
import classStudentsRouter from "./modules/classes/class-students/classStudent.routes.js";
import schedulesRouter from "./modules/schedules/schedule.routes.js";
import learningRecordsRouter from "./modules/learningRecords/learningRecord.routes.js";
import paymentsRouter from "./modules/payments/payment.routes.js";
import reportsRouter from "./modules/reports/report.routes.js";
import dashboardRouter from "./modules/dashboard/dashboard.routes.js";
import errorHandler from "./middlewares/error-handler.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
// Parse incoming JSON requests
app.use(express.json());

app.use("/api/students", studentsRouter);
app.use("/api/subjects", subjectsRouter);
app.use("/api/classes", classesRouter);
app.use("/api/classes", classStudentsRouter);
app.use("/api/schedules", schedulesRouter);
app.use("/api/learning-records", learningRecordsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api", reportsRouter);
app.use("/api/dashboard", dashboardRouter);

app.use(errorHandler);

export default app;
