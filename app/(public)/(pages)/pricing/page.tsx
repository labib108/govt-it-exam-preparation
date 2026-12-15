import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/legacy-card";

export const metadata = {
  title: "Pricing",
  description: "Every mock exam is free for now.",
};

export default function PricingPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Pricing</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="space-y-3 border-primary">
          <h2 className="text-lg font-semibold">Free</h2>
          <p className="text-2xl font-semibold">৳0</p>
          <ul className="list-disc space-y-1 pl-6 text-sm">
            <li>All published mock exams</li>
            <li>Results with explanations</li>
            <li>Attempt history and weak topics</li>
          </ul>
          <Link href="/signup" className={buttonClass("primary", "w-full")}>
            Sign up free
          </Link>
        </Card>
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">Paid</h2>
          <p className="text-muted">Coming later. Everyone is on the free plan for now.</p>
        </Card>
      </div>
    </div>
  );
}
