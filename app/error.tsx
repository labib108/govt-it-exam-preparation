"use client";

import Link from "next/link";
import { Button, buttonClass } from "@/shared/ui/button";

// Shown when a page fails to load. The message never includes error details.
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p role="alert" className="text-muted">
        We could not load this page. Your saved answers are safe. Please try again.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={reset}>Try again</Button>
        <Link href="/" className={buttonClass("secondary")}>
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
