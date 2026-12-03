import { Router } from "express";
import { createSchedule, deleteSchedule, getSchedule, getSchedules, updateSchedule } from "./schedule.controller.js";

const scheduleRouter = Router();
scheduleRouter.get("/", getSchedules);
scheduleRouter.post("/", createSchedule);
scheduleRouter.get("/:id", getSchedule);
scheduleRouter.patch("/:id", updateSchedule);
scheduleRouter.delete("/:id", deleteSchedule);

export default scheduleRouter;
