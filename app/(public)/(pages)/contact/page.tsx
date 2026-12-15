import { publicEnv } from "@/shared/config/env";
import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { Prose } from "@/shared/ui/prose";

export const metadata = pageMetadata({ title: "Contact", description: "How to reach us.", path: "/contact" });

export default function ContactPage() {
  const email = publicEnv().NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <div className="space-y-6">
      <PageHeader title="Contact" />
      {email ? (
        <Prose>
          <p>Questions, mistakes in a question, or ideas? Write to us.</p>
          <Button asChild variant="link" className="px-0">
            <a href={`mailto:${email}`}>{email}</a>
          </Button>
        </Prose>
      ) : (
        <Prose className="text-muted-foreground">
          <p>Contact details are coming soon.</p>
        </Prose>
      )}
    </div>
  );
}
