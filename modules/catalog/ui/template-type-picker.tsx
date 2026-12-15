"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shared/ui/form";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";

export type TypeOption = { value: string; label: string; hint: string };

/** Template type as a set of selectable cards, each with a one-line explanation. */
export function TemplateTypePicker<V extends FieldValues>({
  control,
  name,
  label,
  options,
}: {
  control: Control<V>;
  name: FieldPath<V>;
  label: string;
  options: TypeOption[];
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-3 sm:grid-cols-3">
              {options.map((o) => (
                <label
                  key={o.value}
                  className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-surface has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-light has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
                >
                  <RadioGroupItem value={o.value} className="mt-0.5" />
                  <span className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-foreground">{o.label}</span>
                    <span className="text-xs text-muted-foreground">{o.hint}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
