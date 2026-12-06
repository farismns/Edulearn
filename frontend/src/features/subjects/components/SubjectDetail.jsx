"use client";

import { useState } from "react";
import { ArrowLeft, BookOpen, Pencil, Trash2 } from "lucide-react";

import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";

export default function SubjectDetail({
  subject,
  onBack,
  onEdit,
  onDelete,
  isUsedByClass,
}) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  function handleConfirmDelete() {
    onDelete(subject.id);
    setIsDeleteDialogOpen(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subject Details"
        description="View and manage subject information."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => onEdit(subject)}>
              <Pencil size={16} />
              Edit
            </Button>

            <Button
              variant="danger"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 size={16} />
              Delete
            </Button>
          </div>
        }
      />

      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft size={16} />
        Back to Subjects
      </Button>

      <section className="space-y-6 rounded-xl border border-border bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
            <BookOpen size={28} />
          </div>

          <div className="min-w-0">
            <h2 className="break-words text-lg font-semibold text-text-primary">
              {subject.name}
            </h2>
            <p className="text-sm text-text-secondary">Subject</p>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="mb-4 text-base font-semibold text-text-primary">
            Subject Information
          </h3>

          <div>
            <p className="text-sm text-text-secondary">Name</p>
            <p className="mt-1 break-words font-medium text-text-primary">
              {subject.name}
            </p>
          </div>
        </div>
      </section>

      <Dialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Subject"
        description={
          isUsedByClass
            ? `${subject.name} is used by a class and cannot be deleted.`
            : `Are you sure you want to permanently delete ${subject.name}? This action cannot be undone.`
        }
        confirmText="Delete Subject"
        cancelText="Cancel"
        variant="danger"
        confirmDisabled={isUsedByClass}
      />
    </div>
  );
}
