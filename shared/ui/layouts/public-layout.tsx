import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/shared/ui/container";
import { SiteHeader, type SiteNavItem } from "@/shared/ui/layouts/site-header";

export type PublicLayoutProps = {
  name: string;
  nav: readonly SiteNavItem[];
  footerLinks: readonly SiteNavItem[];
  /** One line shown above the header. Optional link makes the whole line a call to action. */
  promo?: { text: string; href?: string; linkLabel?: string };
  children: React.ReactNode;
};

/** Shell of the public site: promo bar, sticky header, page content, footer. Pages only fill the content. */
export function PublicLayout({ name, nav, footerLinks, promo, children }: PublicLayoutProps) {
  return (
    <>
      {promo && (
        <div role="note" className="bg-primary text-primary-foreground">
          <Container width="wide" className="flex min-h-9 flex-wrap items-center justify-center gap-x-2 py-1.5 text-center text-sm">
            <span>{promo.text}</span>
            {promo.href && (
              <Link href={promo.href} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 outline-offset-2 focus-visible:outline-background md:min-h-0">
                {promo.linkLabel ?? "Learn more"}
              </Link>
            )}
          </Container>
        </div>
      )}
      {/* usePathname() in the header needs Suspense on routes with dynamic params. */}
      <Suspense fallback={<div className="h-16 border-b border-border" />}>
        <SiteHeader name={name} nav={nav} />
      </Suspense>
      <main id="main">{children}</main>
      <footer className="border-t border-border bg-surface">
        <Container width="wide" className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm text-muted-foreground">
            {name}. Practice for the Bangladesh Bank Assistant Director (ICT) exam. Not an official site.
          </p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-primary md:min-h-8"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </footer>
    </>
  );
}
