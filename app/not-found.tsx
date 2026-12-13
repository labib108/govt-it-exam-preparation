import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted">The page you are looking for does not exist or is no longer available.</p>
      <Link href="/" className={buttonClass("primary")}>
        Go to the home page
      </Link>
    </main>
  );
}
