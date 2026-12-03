import {
  createSubject,
  findAllSubjects,
  findSubjectById,
  updateSubjectById,
  deleteSubjectById,
} from "./subject.repository.js";

export const addSubject = async (subjectData) => createSubject(subjectData);

export const getAllSubjects = async () => findAllSubjects();

export const getSubjectById = async (id) => findSubjectById(id);

export const editSubject = async (id, subjectData) =>
  updateSubjectById(id, subjectData);

export const removeSubject = async (id) => deleteSubjectById(id);
