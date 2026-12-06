"use client";

import { useState } from "react";

import Dialog from "@/components/ui/Dialog";
import Input from "@/components/ui/Input";

export default function SubjectForm({
  open,
  onClose,
  onSubmit,
  initialData = null,
}) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const isEditMode = Boolean(initialData);

  function handleSubmit() {
    const trimmedName = name.trim();

    setFormError("");

    if (!trimmedName) {
      setError("Subject name is required.");
      return;
    }

    setError("");

    try {
      onSubmit({ name: trimmedName });
    } catch {
      setFormError("We couldn't save this subject. Please try again.");
    }
  }

  function handleClose() {
    setError("");
    setFormError("");
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      onConfirm={handleSubmit}
      title={isEditMode ? "Edit Subject" : "Add Subject"}
      description={
        isEditMode
          ? "Update the subject name below."
          : "Enter the subject name below."
      }
      confirmText={isEditMode ? "Save Changes" : "Add Subject"}
      cancelText="Cancel"
      closeOnConfirm={false}
    >
      <div className="space-y-4">
        {formError && (
          <p
            role="alert"
            className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger"
          >
            {formError}
          </p>
        )}

        <Input
          label="Subject Name"
          placeholder="e.g. Mathematics"
          value={name}
          onChange={(event) => {
            const nextName = event.target.value;
            setName(nextName);
            if (error && nextName.trim()) setError("");
            if (formError) setFormError("");
          }}
          error={error}
          required
        />
      </div>
    </Dialog>
  );
}
