const variants = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-surface-secondary text-text-secondary",
};

export default function Badge({
  children,
  variant = "neutral",
  className = "",
}) {
  return (
    <span
      className={`
        inline-flex items-center
        rounded-badge px-2 py-1
        text-xs font-medium
        ${variants[variant] ?? variants.neutral}
        ${className}
      `}
    >
      {children}
    </span>
  );
}
