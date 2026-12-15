import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";
import { initials } from "../domain/profile";

/** Avatar circle with the user's name, email and role. Read-only. */
export function AccountSummary({ name, email, roleLabel }: { name: string; email: string; roleLabel: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground"
        >
          {initials(name, email)}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-lg font-semibold text-foreground">{name || "Unnamed user"}</p>
            <Badge variant="info">{roleLabel}</Badge>
          </div>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
        </div>
      </CardContent>
    </Card>
  );
}
