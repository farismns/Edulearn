import {
  findAllStudents,
  findStudentById,
  createStudent,
  updateStudentById,
  deleteStudentById,
} from "./student.repository.js";

export const addStudent = async (studentData) => {
  return createStudent(studentData);
};

export const getAllStudents = async (options) => {
  return findAllStudents(options);
};

export const getStudentById = async (id) => {
  return findStudentById(id);
};

export const editStudent = async (id, studentData) => {
  return updateStudentById(id, studentData);
};

export const removeStudent = async (id) => {
  return deleteStudentById(id);
};
