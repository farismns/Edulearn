import { Router } from "express";
import { getDashboardSummary } from "./dashboard.controller.js";

const dashboardRouter = Router();
dashboardRouter.get("/", getDashboardSummary);

export default dashboardRouter;
