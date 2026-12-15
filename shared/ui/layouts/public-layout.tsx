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
  /** Header right slot (Log in or account menu). Wrap session reads in Suspense. */
  headerActions?: React.ReactNode;
  children: React.ReactNode;
};

/** Shell of the public site: promo bar, sticky header, page content, footer. Pages only fill the content. */
export function PublicLayout({ name, nav, footerLinks, promo, headerActions, children }: PublicLayoutProps) {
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
        <SiteHeader name={name} nav={nav} actions={headerActions} />
      </Suspense>
      <main id="main">{children}</main>
      <footer className="border-t-4 border-accent bg-ink text-background/80">
        <Container width="wide" className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <p className="font-display text-2xl font-extrabold text-background">{name}</p>
            <p className="max-w-sm text-sm leading-relaxed">
              ৯ম গ্রেডের সরকারি আইসিটি চাকরির পরীক্ষার প্রস্তুতির জন্য মডেল টেস্ট, প্রশ্নব্যাংক আর ব্যাখ্যাসহ সমাধান—সবকিছু এক জায়গায়।
            </p>
            <Link
              href="/sample-mock"
              className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-ink hover:bg-accent-hover md:min-h-9"
            >
              ফ্রি স্যাম্পল মক দিন
            </Link>
          </div>
          <FooterColumn title="দ্রুত লিংক" links={nav} />
          <FooterColumn title="প্রস্তুতি" links={footerLinks} />
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-background">যোগাযোগ</h2>
            <p className="text-sm leading-relaxed">কোনো প্রশ্ন বা পরামর্শ থাকলে আমাদের জানান।</p>
            <Link href="/contact" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 hover:text-background md:min-h-8">
              যোগাযোগ করুন
            </Link>
          </div>
        </Container>
        <div className="border-t border-background/10">
          <Container width="wide" className="flex flex-col gap-1 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p>© {name}। সর্বস্বত্ব সংরক্ষিত।</p>
            <p>এটি কোনো নিয়োগকারী প্রতিষ্ঠানের অফিসিয়াল সাইট নয়।</p>
          </Container>
        </div>
      </footer>
    </>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly SiteNavItem[] }) {
  return (
    <nav aria-label={title} className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-background">{title}</h2>
      <ul className="space-y-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-flex min-h-11 items-center text-sm hover:text-accent md:min-h-8">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
