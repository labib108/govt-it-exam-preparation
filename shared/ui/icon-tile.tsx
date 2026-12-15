import { cn } from "@/shared/utils/cn";

/** Small tinted square holding an icon or a step number. Decorative: the text next to it carries the meaning. */
export function IconTile({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex size-10 items-center justify-center rounded-lg bg-primary-light text-sm font-semibold text-primary [&_svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}
