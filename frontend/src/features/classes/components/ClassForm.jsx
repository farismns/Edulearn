"use client";

import { useState } from "react";
import Dialog from "@/components/ui/Dialog";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

export default function ClassForm({ open, onClose, onSubmit, initialData, subjects }) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [subjectId, setSubjectId] = useState(initialData?.subjectId?.toString() ?? "");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  function handleSubmit() {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Class name is required.";
    if (!subjectId) nextErrors.subjectId = "Select a subject.";
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length) return;

    try {
      onSubmit({ name: name.trim(), subjectId: Number(subjectId) });
    } catch {
      setFormError("We couldn't save this class. Please try again.");
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      onConfirm={handleSubmit}
      title={initialData ? "Edit Class" : "Add Class"}
      description={initialData ? "Update the class information below." : "Enter the class information below."}
      confirmText={initialData ? "Save Changes" : "Add Class"}
      closeOnConfirm={false}
    >
      <div className="space-y-4">
        {formError && <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">{formError}</p>}
        <Input label="Class Name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} placeholder="e.g. Grade 8 Mathematics" required />
        <Select
          label="Subject"
          value={subjectId}
          onChange={(event) => setSubjectId(event.target.value)}
          error={errors.subjectId}
          placeholder="Select a subject"
          options={subjects.map((subject) => ({ value: String(subject.id), label: subject.name }))}
          required
        />
      </div>
    </Dialog>
  );
}
