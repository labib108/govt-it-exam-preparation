import { Suspense } from "react";
import { SITE_NAME } from "@/shared/config/seo";
import { HeaderAccount } from "./_components/header-account";
import { PublicLayout } from "@/shared/ui/layouts/public-layout";

const nav = [
  { href: "/", label: "Home" },
  { href: "/cse-job-preparation", label: "CSE Job Preparation" },
  { href: "/questions", label: "Questions" },
  { href: "/question-bank", label: "Question Bank" },
  { href: "/circular", label: "Circular" },
  { href: "/contact", label: "Contact" },
] as const;

const footerLinks = [
  { href: "/syllabus", label: "Syllabus" },
  { href: "/sample-mock", label: "Free sample" },
  { href: "/pricing", label: "Pricing" },
  { href: "/notices", label: "Notices" },
  { href: "/about", label: "About" },
] as const;

const promo = { text: "Everything is free for a limited time.", href: "/signup", linkLabel: "Sign up free" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PublicLayout
      name={SITE_NAME}
      nav={nav}
      footerLinks={footerLinks}
      promo={promo}
      headerActions={
        <Suspense fallback={<div className="size-11 rounded-full bg-muted" aria-hidden />}>
          <HeaderAccount />
        </Suspense>
      }
    >
      {children}
    </PublicLayout>
  );
}
