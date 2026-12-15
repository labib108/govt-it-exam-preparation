"use client";

import Link from "next/link";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

// Shown when a page fails to load. The message never includes error details.
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main">
      <Container width="narrow" className="flex flex-col gap-6 py-16">
        <PageHeader title="Something went wrong" />
        <Alert tone="danger">We could not load this page. Your saved answers are safe. Please try again.</Alert>
        <div className="flex flex-wrap gap-2">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="secondary">
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
