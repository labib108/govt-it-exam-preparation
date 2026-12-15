import { cn } from "@/shared/utils/cn";

/** Plain bulleted list with standard spacing. Children are `<li>` items. */
export function BulletList({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("list-disc space-y-1 pl-6 text-sm", className)} {...props} />;
}
