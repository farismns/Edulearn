import { Router } from "express";
import { getLearningReport } from "./report.controller.js";

const reportRouter = Router();
reportRouter.get("/students/:studentId/reports/learning", getLearningReport);

export default reportRouter;
