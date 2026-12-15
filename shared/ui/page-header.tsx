import { cn } from "@/shared/utils/cn";

/** Page title, optional description and a right-aligned action (usually a button). */
export function PageHeader({
  title,
  description,
  action,
  size = "default",
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  /** `hero` is the large title of the home page. */
  size?: "default" | "hero";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between", className)}>
      <div className="min-w-0">
        <h1
          className={cn(
            "font-semibold tracking-tight text-foreground",
            size === "hero" ? "text-4xl sm:text-5xl" : "text-2xl",
          )}
        >{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}
