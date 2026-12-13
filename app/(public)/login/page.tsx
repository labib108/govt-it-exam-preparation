import Link from "next/link";
import { logIn } from "@/modules/identity";
import { AuthForm } from "@/shared/ui/auth-form";
import { Card } from "@/shared/ui/legacy-card";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Log in</h1>
      <AuthForm action={logIn} submitLabel="Log in" />
      <p className="mt-4 text-sm text-muted">
        No account? <Link href="/signup" className="text-primary underline">Sign up</Link>
      </p>
    </Card>
  );
}
