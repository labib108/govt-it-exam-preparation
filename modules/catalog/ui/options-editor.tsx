"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shared/ui/form";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { TextField } from "@/shared/ui/fields";

export const OPTION_LABELS = ["A", "B", "C", "D"] as const;

/** Four option inputs with a radio that marks the correct one. Field names: option_A..D and `correct`. */
export function OptionsEditor<V extends FieldValues>({ control }: { control: Control<V> }) {
  return (
    <FormField
      control={control}
      name={"correct" as FieldPath<V>}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Options (select the correct one)</FormLabel>
          <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="gap-3">
            {OPTION_LABELS.map((label) => (
              <div key={label} className="flex items-start gap-3">
                <FormControl>
                  <RadioGroupItem value={label} aria-label={`Option ${label} is correct`} className="mt-2.5" />
                </FormControl>
                <div className="flex-1">
                  <TextField control={control} name={`option_${label}` as FieldPath<V>} label={`Option ${label}`} maxLength={1000} />
                </div>
              </div>
            ))}
          </RadioGroup>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
