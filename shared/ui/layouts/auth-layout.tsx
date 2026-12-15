import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";

/** Centered card for log in and sign up. `footer` holds the link to the other form. */
export function AuthLayout({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="py-4 sm:py-10">
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle as="h1" className="text-2xl">
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
        {footer && <CardFooter className="text-sm text-muted-foreground">{footer}</CardFooter>}
      </Card>
    </div>
  );
}
