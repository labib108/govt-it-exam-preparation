import { cn } from "@/shared/utils/cn";

/** Plain bulleted list with standard spacing. Children are `<li>` items. `size="md"` for body-size text. */
export function BulletList({
  size = "sm",
  className,
  ...props
}: React.ComponentProps<"ul"> & { size?: "sm" | "md" }) {
  return <ul className={cn("list-disc space-y-1 pl-6", size === "md" ? "text-base" : "text-sm", className)} {...props} />;
}
