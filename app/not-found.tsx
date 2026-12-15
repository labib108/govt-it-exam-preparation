import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main">
      <Container width="narrow" className="flex flex-col gap-6 py-16">
        <PageHeader
          title="Page not found"
          description="The page you are looking for does not exist or is no longer available."
        />
        <div>
          <Button asChild>
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
