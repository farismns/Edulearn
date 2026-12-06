export default function Table({ children, className = "" }) {
  return (
    <div className="w-full overflow-x-auto rounded-card border border-border">
      <table
        className={`w-full border-collapse text-left text-sm ${className}`}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children, className = "" }) {
  return (
    <thead className={`bg-surface-secondary ${className}`}>{children}</thead>
  );
}

export function TableBody({ children, className = "" }) {
  return (
    <tbody className={`divide-y divide-border bg-surface ${className}`}>
      {children}
    </tbody>
  );
}

export function TableRow({ children, className = "" }) {
  return (
    <tr
      className={`h-[52px] transition-colors hover:bg-surface-secondary/70 ${className}`}
    >
      {children}
    </tr>
  );
}

export function TableHead({ children, className = "" }) {
  return (
    <th
      scope="col"
      className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-text-secondary ${className}`}
    >
      {children}
    </th>
  );
}

export function TableCell({ children, className = "" }) {
  return (
    <td className={`px-4 py-3 text-sm text-text-primary ${className}`}>
      {children}
    </td>
  );
}

export function TableEmpty({ colSpan, message = "No data available." }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-10 text-center text-sm text-text-muted"
      >
        {message}
      </td>
    </tr>
  );
}
