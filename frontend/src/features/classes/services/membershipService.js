import mockMemberships from "@/lib/mock-data/memberships";
import { getStudents } from "@/features/students/services/studentService";

import { getStorageData, setStorageData } from "@/lib/storage/localStorage";

const STORAGE_KEY = "edulearn_memberships";

// Get all memberships
export function getMemberships() {
  const data = getStorageData(STORAGE_KEY, mockMemberships);

  return Array.isArray(data) ? data : mockMemberships;
}

// Get memberships by class ID
export function getClassMemberships(classId) {
  return getMemberships().filter((item) => item.classId === classId);
}

// Create membership
export function createMembership(classId, studentId) {
  const memberships = getMemberships();
  const student = getStudents().find((item) => item.id === studentId);

  if (!student || student.status !== "active") {
    throw new Error("Only active students can be added to a class.");
  }

  const duplicate = memberships.some(
    (item) => item.classId === classId && item.studentId === studentId,
  );

  if (duplicate) {
    throw new Error(
      "This student already has membership history in this class.",
    );
  }

  const newMembership = {
    id: Date.now(),
    classId,
    studentId,
    status: "active",
  };

  const updatedMemberships = [...memberships, newMembership];

  setStorageData(STORAGE_KEY, updatedMemberships);

  return newMembership;
}

// Update membership status
export function updateMembershipStatus(membershipId, status) {
  const memberships = getMemberships();

  const membership = memberships.find((item) => item.id === membershipId);

  if (!membership) {
    throw new Error("Membership not found.");
  }

  const duplicateActiveMembership =
    status === "active" &&
    memberships.some(
      (item) =>
        item.id !== membershipId &&
        item.classId === membership.classId &&
        item.studentId === membership.studentId &&
        item.status === "active",
    );

  if (duplicateActiveMembership) {
    throw new Error(
      "This student already has an active membership in this class.",
    );
  }

  const updatedMemberships = memberships.map((item) =>
    item.id === membershipId ? { ...item, status } : item,
  );

  setStorageData(STORAGE_KEY, updatedMemberships);

  return updatedMemberships;
}
