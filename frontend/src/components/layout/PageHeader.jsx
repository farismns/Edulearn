export default function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Page Information */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold leading-8 text-text-primary">
          {title}
        </h1>

        {description && (
          <p className="text-sm leading-5 text-text-secondary">{description}</p>
        )}
      </div>

      {/* Page Actions */}
      {actions && (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      )}
    </div>
  );
}
