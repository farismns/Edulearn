import { Router } from "express";
import {
  addStudents,
  deleteStudent,
  getStudents,
  editStudentStatus,
} from "./classStudent.controller.js";

const classStudentRouter = Router();
classStudentRouter.get("/:classId/students", getStudents);
classStudentRouter.post("/:classId/students", addStudents);
classStudentRouter.patch("/:classId/students/:studentId", editStudentStatus);
classStudentRouter.delete("/:classId/students/:studentId", deleteStudent);

export default classStudentRouter;
