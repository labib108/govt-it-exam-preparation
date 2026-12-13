import Link from "next/link";

export type NavItem = { href: string; label: string };

/** White sidebar with a thin border (flat design, no dark theme). */
export function Sidebar({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <aside className="w-full border-b border-border bg-background md:w-60 md:border-r md:border-b-0">
      <div className="px-4 py-4 text-lg font-semibold text-text">{title}</div>
      <nav aria-label={title} className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:pb-4">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-11 items-center rounded-control px-3 text-base text-text hover:bg-surface"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
