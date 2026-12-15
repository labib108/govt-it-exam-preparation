import { Input } from "./input";
import { Label } from "./label";

/** Label plus input for plain (non-react-hook-form) forms such as log in. `id` is also the field name. */
export function Field({ id, label, ...props }: { id: string; label: string } & Omit<React.ComponentProps<"input">, "id">) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} {...props} />
    </div>
  );
}
