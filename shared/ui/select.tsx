import type { SelectHTMLAttributes } from "react";

export function Select({
  label,
  id,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; id: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      <select
        id={id}
        className="min-h-11 rounded-control border border-muted bg-background disabled:opacity-60 px-3 text-base text-text"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
