import Link from "next/link";
import { signUp } from "@/modules/identity";
import { pageMetadata } from "@/shared/config/seo";
import { AuthForm } from "@/shared/ui/auth-form";
import { Button } from "@/shared/ui/button";
import { AuthLayout } from "@/shared/ui/layouts/auth-layout";

export const metadata = pageMetadata({
  title: "Sign up",
  description: "Create a free account to take full mock exams.",
  path: "/signup",
});

export default function SignUpPage() {
  return (
    <AuthLayout
      title="Create your account"
      footer={
        <>
          Already registered?
          <Button asChild variant="link" className="px-1">
            <Link href="/login">Log in</Link>
          </Button>
        </>
      }
    >
      <AuthForm action={signUp} submitLabel="Sign up" withName />
    </AuthLayout>
  );
}
