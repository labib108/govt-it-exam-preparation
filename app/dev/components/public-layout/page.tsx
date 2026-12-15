import { notFound } from "next/navigation";
import { logIn } from "@/modules/identity";
import { AuthForm } from "@/shared/ui/auth-form";
import { AuthLayout } from "@/shared/ui/layouts/auth-layout";
import { PublicLayout } from "@/shared/ui/layouts/public-layout";

export const metadata = { title: "PublicLayout demo", robots: { index: false, follow: false } };

const nav = [
  { href: "/", label: "Home" },
  { href: "/dev/components/public-layout", label: "Demo page" },
] as const;

/** Design check page for PublicLayout, SiteHeader, AuthLayout and AuthForm. A 404 in production. */
export default function PublicLayoutDemo() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <PublicLayout name="Demo site" nav={nav} footerLinks={nav} promo={{ text: "Promo bar text.", href: "/", linkLabel: "Link" }}>
      <AuthLayout title="Log in" description="AuthLayout with AuthForm.">
        <AuthForm action={logIn} submitLabel="Log in" />
      </AuthLayout>
    </PublicLayout>
  );
}
