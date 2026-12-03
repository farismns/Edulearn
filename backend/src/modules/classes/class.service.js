import {
  createClass,
  deleteClassById,
  findAllClasses,
  findClassByIdPublic,
  updateClassById,
} from "./class.repository.js";

export const getAllClasses = async (options) => findAllClasses(options);
export const getClassById = async (id) => findClassByIdPublic(id);
export const addClass = async (classData) => createClass(classData);
export const editClass = async (id, classData) =>
  updateClassById(id, classData);
export const removeClass = async (id) => deleteClassById(id);
