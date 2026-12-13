import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";

const nav = [
  { href: "/syllabus", label: "Syllabus" },
  { href: "/sample-mock", label: "Free sample" },
  { href: "/pricing", label: "Pricing" },
  { href: "/notices", label: "Notices" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold text-text">
            BB AD ICT Mock
          </Link>
          <nav aria-label="Account" className="flex items-center gap-2">
            <Link href="/login" className={buttonClass("secondary")}>
              Log in
            </Link>
            <Link href="/signup" className={buttonClass("primary")}>
              Sign up
            </Link>
          </nav>
        </div>
        <nav aria-label="Main" className="mx-auto max-w-5xl overflow-x-auto px-4">
          <ul className="flex gap-1 whitespace-nowrap">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center px-3 text-sm text-text hover:text-primary">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      <footer className="border-t border-border">
        <p className="mx-auto max-w-5xl px-4 py-6 text-sm text-muted">
          BB AD ICT Mock. Practice for the Bangladesh Bank Assistant Director (ICT) exam. Not an official site.
        </p>
      </footer>
    </>
  );
}
