import { useId } from "react";
import { ChevronDown } from "lucide-react";

export default function Select({
  label,
  options = [],
  placeholder = "Select an option",
  error,
  helperText,
  required = false,
  id,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={selectId}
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

      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : helperText ? descriptionId : undefined
          }
          className={`h-10 w-full appearance-none rounded-control border bg-surface px-3 pr-10 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:opacity-60 ${
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-border"
          } ${className}`}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
      </div>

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
