import Link from "next/link";
import { signUp } from "@/modules/identity";
import { AuthForm } from "@/shared/ui/auth-form";
import { Card } from "@/shared/ui/legacy-card";

export const metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Create your account</h1>
      <AuthForm action={signUp} submitLabel="Sign up" withName />
      <p className="mt-4 text-sm text-muted">
        Already registered? <Link href="/login" className="text-primary underline">Log in</Link>
      </p>
    </Card>
  );
}
