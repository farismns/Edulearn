"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, GraduationCap, Plus, Search, X } from "lucide-react";

import PageHeader from "@/components/layout/PageHeader";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";

import Table, {
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

import ClassForm from "./ClassForm";
import ClassDetail from "./ClassDetail";

import {
  createClass,
  updateClass,
  deleteClass as removeClass,
} from "../services/classService";

import {
  getClassMemberships,
  createMembership,
  updateMembershipStatus,
} from "../services/membershipService";

import { useStorageData } from "@/lib/storage/useStorageData";
import mockClasses from "@/lib/mock-data/classes";
import mockMemberships from "@/lib/mock-data/memberships";
import mockStudents from "@/lib/mock-data/students";
import mockSubjects from "@/lib/mock-data/subjects";

export default function ClassesPage() {
  // ==============================
  // MASTER DATA
  // ==============================

  const students = useStorageData("edulearn_students", mockStudents);

  const subjects = useStorageData("edulearn_subjects", mockSubjects);

  const classes = useStorageData("edulearn_classes", mockClasses);

  const memberships = useStorageData("edulearn_memberships", mockMemberships);

  // ==============================
  // STATE
  // ==============================

  const [search, setSearch] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [editingClass, setEditingClass] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const [memberOpen, setMemberOpen] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [memberError, setMemberError] = useState("");

  const [notification, setNotification] = useState(null);

  // ==============================
  // NOTIFICATION TIMEOUT
  // ==============================

  useEffect(() => {
    if (!notification) return undefined;

    const timeoutId = window.setTimeout(() => {
      setNotification(null);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [notification]);

  // ==============================
  // DERIVED DATA
  // ==============================

  const filteredClasses = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return classes.filter((item) => item.name.toLowerCase().includes(keyword));
  }, [classes, search]);

  const currentClass = classes.find((item) => item.id === selectedClassId);

  const currentMembers = currentClass
    ? memberships.filter((item) => item.classId === currentClass.id)
    : [];

  function subjectName(subjectId) {
    return (
      subjects.find((item) => item.id === subjectId)?.name ?? "Unknown subject"
    );
  }

  function studentName(studentId) {
    return (
      students.find((item) => item.id === studentId)?.full_name ??
      "Unknown student"
    );
  }

  function notify(type, message) {
    setNotification({ type, message });
  }

  // ==============================
  // SAVE CLASS
  // ==============================

  function saveClass(data) {
    try {
      if (editingClass) {
        updateClass(editingClass.id, data);

        notify("success", "Class updated successfully.");
      } else {
        createClass(data);

        notify("success", "Class added successfully.");
      }

      setFormOpen(false);
      setEditingClass(null);
    } catch (error) {
      console.error("Failed to save class:", error);

      notify("error", "We couldn't save this class. Please try again.");
    }
  }

  // ==============================
  // DELETE CLASS
  // ==============================

  function handleDeleteClass() {
    if (!deleteTarget) return;

    try {
      removeClass(deleteTarget.id);

      setSelectedClassId(null);
      setDeleteTarget(null);

      notify("success", "Class deleted successfully.");
    } catch (error) {
      console.error("Failed to delete class:", error);

      notify(
        "error",
        "This class has student membership history and cannot be deleted.",
      );

      setDeleteTarget(null);
    }
  }

  // ==============================
  // ADD STUDENT TO CLASS
  // ==============================

  function addMember() {
    if (!memberId) {
      setMemberError("Select a student.");
      return;
    }

    if (!currentClass) return;

    const studentId = Number(memberId);

    const selectedStudent = students.find(
      (student) => student.id === studentId,
    );

    if (!selectedStudent || selectedStudent.status !== "active") {
      setMemberError("Only active students can be added to a class.");
      return;
    }

    try {
      createMembership(currentClass.id, studentId);

      setMemberOpen(false);
      setMemberId("");
      setMemberError("");

      notify("success", "Student added to the class.");
    } catch (error) {
      console.error("Failed to add student:", error);

      setMemberError(
        "This student already has membership history in this class.",
      );
    }
  }

  // ==============================
  // CHANGE MEMBERSHIP STATUS
  // ==============================

  function changeMembership(membership) {
    const nextStatus = membership.status === "active" ? "inactive" : "active";

    try {
      updateMembershipStatus(membership.id, nextStatus);

      notify("success", `Membership marked ${nextStatus}.`);
    } catch (error) {
      console.error("Failed to update membership:", error);

      notify("error", "We couldn't update this membership. Please try again.");
    }
  }

  // ==============================
  // DELETE DIALOG DESCRIPTION
  // ==============================

  const deleteHasHistory = deleteTarget
    ? getClassMemberships(deleteTarget.id).length > 0
    : false;

  // ==============================
  // CLASS DETAIL
  // ==============================

  if (currentClass) {
    return (
      <div className="space-y-6">
        <ClassDetail
          classData={currentClass}
          subjectName={subjectName(currentClass.subjectId)}
          members={currentMembers}
          getStudentName={studentName}
          onBack={() => setSelectedClassId(null)}
          onEdit={() => {
            setEditingClass(currentClass);
            setFormOpen(true);
          }}
          onDelete={() => setDeleteTarget(currentClass)}
          onAddStudent={() => {
            setMemberId("");
            setMemberError("");
            setMemberOpen(true);
          }}
          onChangeMembership={changeMembership}
        />

        {/* EDIT CLASS FORM */}

        <ClassForm
          key={editingClass?.id ?? "new"}
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditingClass(null);
          }}
          onSubmit={saveClass}
          initialData={editingClass}
          subjects={subjects}
        />

        {/* ADD STUDENT DIALOG */}

        <Dialog
          open={memberOpen}
          onClose={() => setMemberOpen(false)}
          onConfirm={addMember}
          title="Add Student"
          description="Choose an active student to enroll in this class."
          confirmText="Add Student"
          closeOnConfirm={false}
        >
          <div className="space-y-3">
            <Select
              label="Student"
              value={memberId}
              onChange={(event) => {
                setMemberId(event.target.value);
                setMemberError("");
              }}
              error={memberError}
              placeholder="Select a student"
              options={students
                .filter((student) => {
                  const isActive = student.status === "active";

                  const alreadyEnrolled = memberships.some(
                    (membership) =>
                      membership.classId === currentClass.id &&
                      membership.studentId === student.id,
                  );

                  return isActive && !alreadyEnrolled;
                })
                .map((student) => ({
                  value: String(student.id),
                  label: student.full_name,
                }))}
              required
            />
          </div>
        </Dialog>

        {/* DELETE CLASS DIALOG */}

        <Dialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteClass}
          title="Delete Class"
          description={
            deleteHasHistory
              ? "This class has student membership history and cannot be deleted."
              : `Are you sure you want to delete ${deleteTarget?.name}?`
          }
          confirmText="Delete Class"
          variant="danger"
          confirmDisabled={deleteHasHistory}
        />

        <Notification
          notification={notification}
          onClose={() => setNotification(null)}
        />
      </div>
    );
  }

  // ==============================
  // MAIN CLASS PAGE
  // ==============================

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes"
        description="Manage your classes and student enrollments."
        actions={
          <Button
            onClick={() => {
              setEditingClass(null);
              setFormOpen(true);
            }}
          >
            <Plus size={16} />
            Add Class
          </Button>
        }
      />

      {/* SEARCH */}

      <div className="flex w-full max-w-xl flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <Input
            placeholder="Search classes by name..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search classes by name"
            className="pl-10"
          />
        </div>

        {search && (
          <Button
            variant="ghost"
            onClick={() => setSearch("")}
            className="shrink-0"
          >
            <X size={16} />
            Clear search
          </Button>
        )}
      </div>

      {/* CLASS LIST */}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <GraduationCap size={18} className="text-text-secondary" />

          <h2 className="text-base font-semibold">Class List</h2>

          <span className="text-sm text-text-muted">
            ({filteredClasses.length})
          </span>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Class Name</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredClasses.length > 0 ? (
              filteredClasses.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>

                  <TableCell>{subjectName(item.subjectId)}</TableCell>

                  <TableCell>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSelectedClassId(item.id)}
                        aria-label={`View ${item.name}`}
                        title="View class"
                        className="rounded-md p-2 text-text-secondary hover:bg-surface-secondary"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableEmpty
                colSpan={3}
                message={
                  search.trim()
                    ? "No classes match your search."
                    : "No classes yet. Add your first class to get started."
                }
              />
            )}
          </TableBody>
        </Table>
      </section>

      {/* ADD CLASS FORM */}

      <ClassForm
        key={editingClass?.id ?? "new"}
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingClass(null);
        }}
        onSubmit={saveClass}
        initialData={editingClass}
        subjects={subjects}
      />

      {/* DELETE CLASS DIALOG */}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteClass}
        title="Delete Class"
        description={
          deleteHasHistory
            ? "This class has student membership history and cannot be deleted."
            : `Are you sure you want to delete ${deleteTarget?.name}?`
        }
        confirmText="Delete Class"
        variant="danger"
        confirmDisabled={deleteHasHistory}
      />

      <Notification
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </div>
  );
}

// ==============================
// NOTIFICATION COMPONENT
// ==============================

function Notification({ notification, onClose }) {
  if (!notification) return null;

  const isError = notification.type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live="polite"
      className={`fixed inset-x-4 top-4 z-50 flex items-start justify-between gap-3 rounded-control border px-4 py-3 text-sm shadow-lg sm:left-auto sm:right-6 sm:max-w-sm ${
        isError
          ? "border-danger/30 bg-danger-soft text-danger"
          : "border-success/30 bg-success-soft text-success"
      }`}
    >
      <span>{notification.message}</span>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="shrink-0"
      >
        <X size={16} />
      </button>
    </div>
  );
}
