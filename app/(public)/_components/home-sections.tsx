import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, ListChecks, ShieldCheck } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Container } from "@/shared/ui/container";
import { IconTile } from "@/shared/ui/icon-tile";
import { PageHeader } from "@/shared/ui/page-header";
import { Progress } from "@/shared/ui/progress";
import { Section } from "@/shared/ui/section";
import { StatCard } from "@/shared/ui/stat-card";

const stats = [
  ["100", "Questions per exam"],
  ["60 min", "Server-controlled timer"],
  ["Negative", "Marking like the real exam"],
  ["Free", "Sample mock to start"],
] as const;

const features = [
  { icon: ListChecks, title: "Real exam format", text: "100 questions, 60 minutes, negative marking, chosen by subject mix." },
  { icon: ShieldCheck, title: "Server-controlled", text: "The timer and the marking run on the server, so your result is fair and cannot be changed." },
  { icon: CheckCircle2, title: "Learn from mistakes", text: "Every question comes back with the correct answer and an explanation." },
  { icon: BarChart3, title: "Find weak topics", text: "Accuracy by subject and topic shows what to study next." },
] as const;

const steps = [
  ["Create a free account", "Sign up in a minute and open your dashboard."],
  ["Take a timed mock", "Answer 100 MCQs in 60 minutes under real conditions."],
  ["Review and improve", "See your score, read explanations, and target weak topics."],
] as const;

const previewRows = [
  ["Computer Fundamentals", 82],
  ["Networking", 74],
  ["Database", 61],
] as const;

export function Hero() {
  return (
    <section className="border-b border-border">
      <Container width="wide" className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div className="space-y-6">
          <Badge variant="info" className="max-w-full whitespace-normal">
            Bangladesh Bank · Assistant Director (ICT)
          </Badge>
          <PageHeader
            size="hero"
            title="Practise like it is the real exam."
            description="Full-length mock exams that behave like the real one: timed, marked with negative marking, and explained question by question. Free to start."
          />
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/sample-mock">Try a free sample</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/signup">Create a free account</Link>
            </Button>
          </div>
        </div>

        <Card aria-hidden className="bg-surface">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Mock exam result</CardTitle>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="size-3.5" /> 54:12 used
            </span>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-4xl font-semibold tracking-tight">
              74.5 <span className="text-base font-normal text-muted-foreground">/ 100</span>
            </p>
            <ul className="space-y-4">
              {previewRows.map(([label, value]) => (
                <li key={label} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span>{label}</span>
                    <span className="text-muted-foreground">{value}%</span>
                  </div>
                  <Progress value={value} label={`${label} accuracy`} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </Container>
    </section>
  );
}

export function Stats() {
  return (
    <section aria-label="At a glance" className="border-b border-border bg-surface">
      <Container width="wide" className="grid grid-cols-2 gap-4 py-8 lg:grid-cols-4">
        {stats.map(([value, label]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </Container>
    </section>
  );
}

export function Features() {
  return (
    <Container width="wide" className="py-12 lg:py-20">
      <Section
        id="features-title"
        size="lg"
        title="Everything you need to prepare"
        description="Built around the way the real exam is run and marked."
        className="gap-8"
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="h-full">
                <CardHeader>
                  <IconTile>
                    <Icon aria-hidden />
                  </IconTile>
                  <CardTitle as="h3" className="pt-2">
                    {title}
                  </CardTitle>
                  <CardDescription>{text}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </Container>
  );
}

export function Steps() {
  return (
    <div className="border-y border-border bg-surface">
      <Container width="wide" className="py-12 lg:py-20">
        <Section id="steps-title" size="lg" title="How it works" className="gap-8">
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <Card className="h-full">
                  <CardHeader>
                    <IconTile>{i + 1}</IconTile>
                    <CardTitle as="h3" className="pt-2">
                      {title}
                    </CardTitle>
                    <CardDescription>{text}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ol>
        </Section>
      </Container>
    </div>
  );
}

export function FinalCta() {
  return (
    <Container width="wide" className="py-12 lg:py-20">
      <Card className="border-primary/30 bg-primary-light">
        <CardHeader className="gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-2">
            <CardTitle as="h2" className="text-2xl leading-tight">
              Ready for your first mock?
            </CardTitle>
            <CardDescription>Start with a free sample, no card needed.</CardDescription>
          </div>
          <Button asChild size="lg">
            <Link href="/signup">Create a free account</Link>
          </Button>
        </CardHeader>
      </Card>
    </Container>
  );
}
