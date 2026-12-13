import { Card as BaseCard, CardContent } from "./card";

/** Adapter for user and public pages. Own no styling; remove when 7b and 7c move to Card directly. */
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <BaseCard className={className}>
      <CardContent>{children}</CardContent>
    </BaseCard>
  );
}
