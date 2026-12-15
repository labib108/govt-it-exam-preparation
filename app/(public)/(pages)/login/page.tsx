import Link from "next/link";
import { logIn } from "@/modules/identity";
import { pageMetadata } from "@/shared/config/seo";
import { AuthForm } from "@/shared/ui/auth-form";
import { Button } from "@/shared/ui/button";
import { AuthLayout } from "@/shared/ui/layouts/auth-layout";

export const metadata = pageMetadata({
  title: "Log in",
  description: "Log in to take mock exams and see your results.",
  path: "/login",
});

export default function LoginPage() {
  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          No account?
          <Button asChild variant="link" className="px-1">
            <Link href="/signup">Sign up</Link>
          </Button>
        </>
      }
    >
      <AuthForm action={logIn} submitLabel="Log in" />
    </AuthLayout>
  );
}
