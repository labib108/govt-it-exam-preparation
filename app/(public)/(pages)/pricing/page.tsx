import Link from "next/link";
import { pageMetadata } from "@/shared/config/seo";
import { Badge } from "@/shared/ui/badge";
import { BulletList } from "@/shared/ui/bullet-list";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = pageMetadata({
  title: "Pricing",
  description: "Every mock exam is free for now.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Pricing" description="Every mock exam is free for now." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary">
          <CardHeader>
            <CardTitle as="h2" className="flex items-center gap-2">
              Free <Badge>Current plan</Badge>
            </CardTitle>
            <CardDescription>৳0</CardDescription>
          </CardHeader>
          <CardContent>
            <BulletList>
              <li>All published mock exams</li>
              <li>Results with explanations</li>
              <li>Attempt history and weak topics</li>
            </BulletList>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/signup">Sign up free</Link>
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle as="h2">Paid</CardTitle>
            <CardDescription>Coming later. Everyone is on the free plan for now.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
