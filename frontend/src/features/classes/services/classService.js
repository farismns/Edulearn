import mockClasses from "@/lib/mock-data/classes";

import { getStorageData, setStorageData } from "@/lib/storage/localStorage";

const STORAGE_KEY = "edulearn_classes";

export function getClasses() {
  const data = getStorageData(STORAGE_KEY, mockClasses);

  return Array.isArray(data) ? data : mockClasses;
}

export function createClass(classData) {
  const classes = getClasses();

  const newClass = {
    id: Date.now(),
    ...classData,
  };

  const updatedClasses = [...classes, newClass];

  setStorageData(STORAGE_KEY, updatedClasses);

  return newClass;
}

export function updateClass(id, classData) {
  const classes = getClasses();

  const updatedClasses = classes.map((item) =>
    item.id === id ? { ...item, ...classData } : item,
  );

  setStorageData(STORAGE_KEY, updatedClasses);

  return updatedClasses;
}

export function deleteClass(id) {
  const classes = getClasses();
  const memberships = getMembershipsForClass(id);

  if (memberships.length > 0) {
    throw new Error(
      "This class has student membership history and cannot be deleted.",
    );
  }

  const updatedClasses = classes.filter((item) => item.id !== id);

  setStorageData(STORAGE_KEY, updatedClasses);

  return updatedClasses;
}

import { getMemberships } from "./membershipService";

function getMembershipsForClass(classId) {
  return getMemberships().filter(
    (membership) => membership.classId === classId,
  );
}
