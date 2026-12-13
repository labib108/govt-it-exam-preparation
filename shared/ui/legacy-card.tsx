export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-control border border-border bg-background p-6 ${className}`.trim()}>{children}</div>;
}
