import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/shared/ui/layouts/site-header";
import { Container } from "@/shared/ui/container";

const SITE_NAME = "BB AD ICT Mock";

const nav = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/cse-job-preparation", label: "CSE Job Preparation" },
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

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 border-b border-border" />}>
        <SiteHeader name={SITE_NAME} nav={nav} />
      </Suspense>
      <main id="main">{children}</main>
      <footer className="border-t border-border bg-surface">
        <Container width="wide" className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm text-muted">
            {SITE_NAME}. Practice for the Bangladesh Bank Assistant Director (ICT) exam. Not an official site.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center text-sm text-muted hover:text-primary md:min-h-8">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </footer>
    </>
  );
}
