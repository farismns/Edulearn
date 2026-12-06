"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Eye, Plus, Search, X } from "lucide-react";

import PageHeader from "@/components/layout/PageHeader";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table, {
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

import SubjectDetail from "./SubjectDetail";
import SubjectForm from "./SubjectForm";

import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "../services/subjectService";

// Temporary mock relationship.
// Subject records remain { id, name }.
const mockClassUsageBySubjectId = {
  2: ["mock-class-1"],
};

export default function SubjectsPage() {
  // ==============================
  // STATE
  // ==============================

  const [search, setSearch] = useState("");

  const [subjects, setSubjects] = useState(() => getSubjects());

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);
  const [notification, setNotification] = useState(null);

  // ==============================
  // NOTIFICATION TIMEOUT
  // ==============================

  useEffect(() => {
    if (!notification) return undefined;

    const timeoutId = window.setTimeout(() => setNotification(null), 4000);

    return () => window.clearTimeout(timeoutId);
  }, [notification]);

  // ==============================
  // FILTER SUBJECTS
  // ==============================

  const filteredSubjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return subjects;

    return subjects.filter((subject) =>
      subject.name.toLowerCase().includes(keyword),
    );
  }, [search, subjects]);

  // ==============================
  // HELPER FUNCTIONS
  // ==============================

  function showNotification(type, message) {
    setNotification({ type, message });
  }

  function openCreateForm() {
    setEditingSubject(null);
    setIsFormOpen(true);
  }

  function openEditForm(subject) {
    setEditingSubject(subject);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingSubject(null);
  }

  // ==============================
  // ADD SUBJECT
  // ==============================

  function handleCreateSubject(subjectData) {
    try {
      createSubject(subjectData);

      setSubjects(getSubjects());
      closeForm();

      showNotification("success", "Subject added successfully.");
    } catch {
      showNotification(
        "error",
        "We couldn't add the subject. Please try again.",
      );

      throw new Error("Unable to add subject");
    }
  }

  // ==============================
  // EDIT SUBJECT
  // ==============================

  function handleUpdateSubject(subjectData) {
    if (!editingSubject) return;

    try {
      updateSubject(editingSubject.id, subjectData);

      setSubjects(getSubjects());
      closeForm();

      showNotification("success", "Subject updated successfully.");
    } catch {
      showNotification(
        "error",
        "We couldn't update the subject. Please try again.",
      );

      throw new Error("Unable to update subject");
    }
  }

  // ==============================
  // DELETE SUBJECT
  // ==============================

  function handleDeleteSubject(subjectId) {
    const isUsedByClass =
      (mockClassUsageBySubjectId[subjectId] ?? []).length > 0;

    if (isUsedByClass) {
      showNotification(
        "error",
        "This subject cannot be deleted because it is used by a class.",
      );
      return;
    }

    try {
      deleteSubject(subjectId);

      setSubjects(getSubjects());
      setSelectedSubject(null);

      showNotification("success", "Subject deleted successfully.");
    } catch {
      showNotification(
        "error",
        "We couldn't delete the subject. Please try again.",
      );
    }
  }

  // ==============================
  // SUBJECT DETAIL
  // ==============================

  if (selectedSubject) {
    const currentSubject =
      subjects.find((subject) => subject.id === selectedSubject.id) ??
      selectedSubject;

    const isUsedByClass =
      (mockClassUsageBySubjectId[currentSubject.id] ?? []).length > 0;

    return (
      <>
        <SubjectDetail
          subject={currentSubject}
          onBack={() => setSelectedSubject(null)}
          onEdit={(subject) => {
            setSelectedSubject(null);
            openEditForm(subject);
          }}
          onDelete={handleDeleteSubject}
          isUsedByClass={isUsedByClass}
        />

        <Notification
          notification={notification}
          onClose={() => setNotification(null)}
        />
      </>
    );
  }

  // ==============================
  // MAIN PAGE
  // ==============================

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <PageHeader
        title="Subjects"
        description="Manage the subjects you teach."
        actions={
          <Button onClick={openCreateForm}>
            <Plus size={16} />
            Add Subject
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
            placeholder="Search subjects by name..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search subjects by name"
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

      {/* SUBJECT LIST */}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-text-secondary" />

          <h2 className="text-base font-semibold text-text-primary">
            Subject List
          </h2>

          <span className="text-sm text-text-muted">
            ({filteredSubjects.length})
          </span>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject Name</TableHead>
              <TableHead>Class Usage</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredSubjects.length === 0 ? (
              <TableEmpty
                colSpan={3}
                message={
                  search.trim()
                    ? "No subjects match your search."
                    : "No subjects yet. Add your first subject to get started."
                }
              />
            ) : (
              filteredSubjects.map((subject) => {
                const isUsedByClass =
                  (mockClassUsageBySubjectId[subject.id] ?? []).length > 0;

                return (
                  <TableRow key={subject.id}>
                    {/* SUBJECT NAME */}

                    <TableCell>
                      <span className="font-medium text-text-primary">
                        {subject.name}
                      </span>
                    </TableCell>

                    {/* CLASS USAGE */}

                    <TableCell>
                      <Badge variant={isUsedByClass ? "info" : "neutral"}>
                        {isUsedByClass ? "Used by class" : "Not in use"}
                      </Badge>
                    </TableCell>

                    {/* ACTIONS: VIEW ONLY */}

                    <TableCell>
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => setSelectedSubject(subject)}
                          aria-label={`View ${subject.name}`}
                          title="View subject"
                          className="rounded-md p-2 text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </section>

      {/* ADD / EDIT SUBJECT FORM */}

      <SubjectForm
        key={editingSubject?.id ?? "new-subject"}
        open={isFormOpen}
        onClose={closeForm}
        onSubmit={editingSubject ? handleUpdateSubject : handleCreateSubject}
        initialData={editingSubject}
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
