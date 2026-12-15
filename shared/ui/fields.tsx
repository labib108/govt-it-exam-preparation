"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Checkbox } from "./checkbox";
import { Combobox } from "./combobox";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "./form";
import { Input } from "./input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Textarea } from "./textarea";

type Base<V extends FieldValues> = {
  control: Control<V>;
  name: FieldPath<V>;
  label: string;
  description?: string;
};

export function TextField<V extends FieldValues>({
  control,
  name,
  label,
  description,
  ...input
}: Base<V> & Omit<React.ComponentProps<"input">, "name" | "defaultValue" | "value">) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...input} {...field} value={field.value ?? ""} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function TextareaField<V extends FieldValues>({
  control,
  name,
  label,
  description,
  ...area
}: Base<V> & Omit<React.ComponentProps<"textarea">, "name" | "defaultValue" | "value">) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Textarea {...area} {...field} value={field.value ?? ""} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function SelectField<V extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
  placeholder = "Choose…",
  disabled,
  onValueChange,
}: Base<V> & {
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select
            value={field.value ?? ""}
            disabled={disabled}
            onValueChange={(v) => {
              field.onChange(v);
              onValueChange?.(v);
            }}
          >
            <FormControl>
              <SelectTrigger className="w-full" onBlur={field.onBlur}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** Like SelectField, but with a search box inside the list. Use for long lists (subjects, topics). */
export function SearchableSelectField<V extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
  placeholder = "Choose…",
  searchPlaceholder = "Search…",
  disabled,
  onValueChange,
}: Base<V> & {
  options: { value: string; label: string }[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Combobox
              value={field.value ?? ""}
              options={options}
              placeholder={placeholder}
              searchPlaceholder={searchPlaceholder}
              disabled={disabled}
              onBlur={field.onBlur}
              onChange={(v) => {
                field.onChange(v);
                onValueChange?.(v);
              }}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function CheckField<V extends FieldValues>({ control, name, label, description }: Base<V>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex-row items-start gap-3">
          <FormControl>
            <Checkbox checked={field.value === true} onCheckedChange={(v) => field.onChange(v === true)} />
          </FormControl>
          <div className="flex flex-col gap-1">
            <FormLabel>{label}</FormLabel>
            {description && <FormDescription>{description}</FormDescription>}
          </div>
        </FormItem>
      )}
    />
  );
}
