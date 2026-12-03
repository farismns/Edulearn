import { Router } from "express";
import {
  createLearningRecord,
  getLearningRecord,
  getLearningRecords,
  updateLearningRecord,
} from "./learningRecord.controller.js";

const learningRecordRouter = Router();
learningRecordRouter.get("/", getLearningRecords);
learningRecordRouter.post("/", createLearningRecord);
learningRecordRouter.get("/:id", getLearningRecord);
learningRecordRouter.patch("/:id", updateLearningRecord);

export default learningRecordRouter;
