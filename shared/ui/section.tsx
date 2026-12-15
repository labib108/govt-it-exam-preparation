import { cn } from "@/shared/utils/cn";

/** A titled block of page content with standard vertical rhythm. */
export function Section({
  id,
  size = "default",
  align = "left",
  title,
  description,
  action,
  className,
  children,
}: {
  /** Set when a landmark or aria-labelledby points at the heading. */
  id?: string;
  /** `lg` is a page-level section heading (home page). */
  size?: "default" | "lg";
  /** `center` centers the heading block (marketing sections). */
  align?: "left" | "center";
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      {(title || action) && (
        <div className={cn("flex items-start justify-between gap-3", align === "center" && "justify-center text-center")}>
          <div className={align === "center" ? "mx-auto max-w-2xl" : undefined}>
            {title && <h2
                id={id}
                className={cn(
                  "font-semibold text-foreground",
                  size === "lg" ? "text-2xl tracking-tight sm:text-3xl" : "text-lg",
                )}
              >
                {title}
              </h2>}
            {description && (
              <p className={cn("text-muted-foreground", size === "lg" ? "mt-2 text-base" : "text-sm")}>{description}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
