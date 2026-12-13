import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Input as BaseInput } from "./input";
import { Label } from "./label";
import { NativeSelect } from "./native-select";
import { Textarea as BaseTextarea } from "./textarea";

// Adapters with a built-in label for user and public pages. They own no styling;
// remove when 7b and 7c move those pages to the form components.

type Field = { label: string; id: string };

export function Input({ label, id, ...props }: InputHTMLAttributes<HTMLInputElement> & Field) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <BaseInput id={id} {...props} />
    </div>
  );
}

export function Select({ label, id, children, ...props }: Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> & Field) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} {...props}>
        {children}
      </NativeSelect>
    </div>
  );
}

export function Textarea({ label, id, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & Field) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <BaseTextarea id={id} {...props} />
    </div>
  );
}
