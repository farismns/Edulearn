import {
  addClassStudents,
  classExists,
  findClassStudents,
  updateClassStudentStatus,
  removeClassStudent,
} from "./classStudent.repository.js";

export const getClassStudents = async (classId, status) => {
  if (!(await classExists(classId))) return null;
  return findClassStudents(classId, status);
};

export const addStudentsToClass = async (classId, studentIds) =>
  addClassStudents(classId, studentIds);
export const editClassStudentStatus = async (classId, studentId, status) =>
  updateClassStudentStatus(classId, studentId, status);
export const deleteClassStudent = async (classId, studentId) =>
  removeClassStudent(classId, studentId);
