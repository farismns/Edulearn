"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import { X } from "lucide-react";

export default function Dialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  loading = false,
  closeOnConfirm = true,
  confirmDisabled = false,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleCancel(event) {
    event.preventDefault();
    onClose?.();
  }

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) {
      onClose?.();
    }
  }

  function handleConfirm() {
    onConfirm?.();
    if (closeOnConfirm) onClose?.();
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby="dialog-title"
      aria-describedby={description ? "dialog-description" : undefined}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-4 backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px] open:flex open:items-center open:justify-center"
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-dialog border border-border bg-surface p-4 shadow-lg sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="dialog-title"
              className="text-lg font-semibold text-text-primary"
            >
              {title}
            </h2>

            {description && (
              <p
                id="dialog-description"
                className="text-sm leading-5 text-text-secondary"
              >
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="rounded-control p-1 text-text-muted transition-colors hover:bg-surface-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {children && <div className="mt-5">{children}</div>}

        {/* Footer */}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>

          <Button
            variant={variant}
            onClick={handleConfirm}
            loading={loading}
            disabled={confirmDisabled}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
