import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, ListChecks, ShieldCheck } from "lucide-react";
import { pageMetadata } from "@/shared/config/seo";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Container } from "@/shared/ui/container";
import { Progress } from "@/shared/ui/progress";

export const metadata = pageMetadata({
  title: "Bangladesh Bank AD ICT — Live MCQ Mock Exam",
  description:
    "Practice the Bangladesh Bank Assistant Director (ICT) written exam: 100 MCQs in 60 minutes, server-timed, marked with negative marking, with explanations and weak-topic tracking.",
  path: "/",
});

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

function SectionHeading({ id, title, text }: { id: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl space-y-2">
      <h2 id={id} className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {text && <p className="text-muted-foreground">{text}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="border-b border-border">
        <Container width="wide" className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div className="space-y-6">
            <Badge variant="info">Bangladesh Bank · Assistant Director (ICT)</Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Practise like it is the real exam.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Full-length mock exams that behave like the real one: timed, marked with negative marking, and explained
              question by question. Free to start.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/sample-mock">Try a free sample</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/signup">Create a free account</Link>
              </Button>
            </div>
          </div>

          <Card aria-hidden className="bg-surface p-2 sm:p-4">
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

      <section aria-label="At a glance" className="border-b border-border bg-surface">
        <Container width="wide" className="grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {stats.map(([value, label]) => (
            <div key={label}>
              <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </Container>
      </section>

      <section aria-labelledby="features-title">
        <Container width="wide" className="space-y-8 py-12 lg:py-20">
          <SectionHeading id="features-title" title="Everything you need to prepare" text="Built around the way the real exam is run and marked." />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Card className="h-full">
                  <CardHeader>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <CardTitle as="h3" className="pt-2">
                      {title}
                    </CardTitle>
                    <CardDescription>{text}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="steps-title" className="border-y border-border bg-surface">
        <Container width="wide" className="space-y-8 py-12 lg:py-20">
          <SectionHeading id="steps-title" title="How it works" />
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <Card className="h-full">
                  <CardHeader>
                    <Badge className="size-8 justify-center rounded-full text-sm">{i + 1}</Badge>
                    <CardTitle as="h3" className="pt-2">
                      {title}
                    </CardTitle>
                    <CardDescription>{text}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="cta-title">
        <Container width="wide" className="py-12 lg:py-20">
          <Card className="border-primary/30 bg-primary-light">
            <CardHeader className="gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="space-y-2">
                <CardTitle as="h2" id="cta-title" className="text-2xl leading-tight">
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
      </section>
    </>
  );
}
