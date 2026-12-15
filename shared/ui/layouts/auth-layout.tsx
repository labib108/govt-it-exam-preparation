import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";

/**
 * Centered card for log in and sign up. `footer` holds the link to the other form.
 * With `aside`, the card becomes a two-column panel: dark benefits panel on the left (desktop), form on the right.
 */
export function AuthLayout({
  title,
  description,
  footer,
  aside,
  children,
}: {
  title: string;
  description?: string;
  footer?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const form = (
    <>
      <CardHeader>
        <CardTitle as="h1" className="font-display text-2xl font-extrabold sm:text-3xl">
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer && <CardFooter className="text-sm text-muted-foreground">{footer}</CardFooter>}
    </>
  );

  if (!aside) {
    return (
      <div className="py-4 sm:py-10">
        <Card className="mx-auto max-w-md">{form}</Card>
      </div>
    );
  }

  return (
    <div className="bg-surface px-4 py-8 sm:py-14">
      <Card className="mx-auto grid max-w-4xl gap-0 overflow-hidden py-0 shadow-lg lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative isolate hidden flex-col justify-center gap-6 overflow-hidden bg-ink p-10 text-background lg:flex">
          <div aria-hidden className="absolute -left-20 -top-20 -z-10 size-64 rounded-full bg-highlight/20 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -right-16 -z-10 size-64 rounded-full bg-accent/20 blur-3xl" />
          {aside}
        </aside>
        <div className="flex flex-col gap-2 py-8 sm:py-10">{form}</div>
      </Card>
    </div>
  );
}
