import type { TextareaHTMLAttributes } from "react";

export function Textarea({
  label,
  id,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; id: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      <textarea
        id={id}
        className="min-h-24 rounded-control border border-muted bg-background disabled:opacity-60 px-3 py-2 text-base text-text placeholder:text-muted"
        {...props}
      />
    </div>
  );
}
