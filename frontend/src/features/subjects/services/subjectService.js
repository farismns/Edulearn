import mockSubjects from "@/lib/mock-data/subjects";
import { getStorageData, setStorageData } from "@/lib/storage/localStorage";

const STORAGE_KEY = "edulearn_subjects";

export function getSubjects() {
  return getStorageData(STORAGE_KEY, mockSubjects);
}

export function createSubject(subjectData) {
  const subjects = getSubjects();

  const newSubject = {
    id: Date.now(),
    ...subjectData,
  };

  const updatedSubjects = [...subjects, newSubject];

  setStorageData(STORAGE_KEY, updatedSubjects);

  return newSubject;
}

export function updateSubject(id, subjectData) {
  const subjects = getSubjects();

  const updatedSubjects = subjects.map((subject) =>
    subject.id === id ? { ...subject, ...subjectData } : subject,
  );

  setStorageData(STORAGE_KEY, updatedSubjects);

  return updatedSubjects;
}

export function deleteSubject(id) {
  const subjects = getSubjects();

  const updatedSubjects = subjects.filter((subject) => subject.id !== id);

  setStorageData(STORAGE_KEY, updatedSubjects);

  return updatedSubjects;
}
