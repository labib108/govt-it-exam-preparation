import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-lg font-semibold text-text">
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
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}
