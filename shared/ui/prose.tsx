import { cn } from "@/shared/utils/cn";

/** Readable block of running text (about page, notice body). `plain` keeps line breaks and shows text as written. */
export function Prose({
  plain = false,
  className,
  ...props
}: React.ComponentProps<"div"> & { plain?: boolean }) {
  return (
    <div
      className={cn(
        "max-w-2xl space-y-4 text-base leading-7 text-foreground [&_h2]:pt-2 [&_h2]:text-lg [&_h2]:font-semibold",
        plain && "whitespace-pre-wrap break-words",
        className,
      )}
      {...props}
    />
  );
}
