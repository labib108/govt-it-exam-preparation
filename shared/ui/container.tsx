import { cn } from "@/shared/utils/cn";

const widths = { narrow: "max-w-2xl", default: "max-w-5xl", wide: "max-w-7xl" } as const;

/** Centers page content and sets its max width. */
export function Container({
  width = "default",
  className,
  ...props
}: React.ComponentProps<"div"> & { width?: keyof typeof widths }) {
  return <div className={cn("mx-auto w-full px-4 sm:px-6", widths[width], className)} {...props} />;
}
