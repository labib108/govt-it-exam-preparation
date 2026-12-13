import type { InputHTMLAttributes } from "react";

export function Input({
  label,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      <input
        id={id}
        className="min-h-11 rounded-control border border-border bg-background px-3 text-base text-text placeholder:text-muted disabled:opacity-60"
        {...props}
      />
    </div>
  );
}
