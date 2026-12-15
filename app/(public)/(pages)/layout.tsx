import { Container } from "@/shared/ui/container";

/** Standard content width for public pages. The home page opts out (full-width sections). */
export default function PublicPagesLayout({ children }: { children: React.ReactNode }) {
  return <Container className="py-10">{children}</Container>;
}
