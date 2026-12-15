import Link from "next/link";
import { Card } from "./card";

export type LinkListItem = { href: string; title: string; hint?: string };

/** Card of divided rows, each a link with a title and an optional hint line (notices, circulars). */
export function LinkList({ items }: { items: readonly LinkListItem[] }) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <ul className="divide-y divide-border">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="block min-h-11 px-6 py-4 hover:bg-surface">
              <span className="font-medium text-foreground">{i.title}</span>
              {i.hint && <span className="block text-sm text-muted-foreground">{i.hint}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
