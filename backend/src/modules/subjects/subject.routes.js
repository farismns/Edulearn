import { Router } from "express";
import {
  getSubjects,
  getSubject,
  createSubject,
  updateSubject,
  deleteSubject,
} from "./subject.controller.js";

const subjectRouter = Router();

subjectRouter.get("/", getSubjects);
subjectRouter.get("/:id", getSubject);
subjectRouter.post("/", createSubject);
subjectRouter.patch("/:id", updateSubject);
subjectRouter.delete("/:id", deleteSubject);

export default subjectRouter;
