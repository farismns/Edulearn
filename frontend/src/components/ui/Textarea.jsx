import { useId } from "react";

export default function Textarea({
  label,
  error,
  helperText,
  required = false,
  id,
  className = "",
  rows = 4,
  ...props
}) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  const descriptionId = `${textareaId}-description`;
  const errorId = `${textareaId}-error`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-text-primary"
        >
          {label}
          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? errorId : helperText ? descriptionId : undefined
        }
        className={`w-full resize-y rounded-control border bg-surface px-3 py-2.5 text-sm leading-5 text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:opacity-60 ${
          error
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-border"
        } ${className}`}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={descriptionId} className="text-xs text-text-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
