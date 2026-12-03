import {
  createLearningRecord,
  findAllLearningRecords,
  findLearningRecordById,
  updateLearningRecordById,
} from "./learningRecord.repository.js";

export const getAllLearningRecords = async (options) =>
  findAllLearningRecords(options);
export const getLearningRecordById = async (id) => findLearningRecordById(id);
export const addLearningRecord = async (data) => createLearningRecord(data);
export const editLearningRecord = async (id, notes) =>
  updateLearningRecordById(id, notes);
