import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, ListChecks, ShieldCheck, Target } from "lucide-react";
import { buttonClass } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

export const metadata = {
  title: "Bangladesh Bank AD ICT — Live MCQ Mock Exam",
  description:
    "Practice the Bangladesh Bank Assistant Director (ICT) written exam: 100 MCQs in 60 minutes, server-timed, marked with negative marking, with explanations and weak-topic tracking.",
};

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
  ["Computer Fundamentals", "82%"],
  ["Networking", "74%"],
  ["Database", "61%"],
] as const;

export default function HomePage() {
  return (
    <>
      <section className="border-b border-border">
        <Container width="wide" className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div className="space-y-6">
            <p className="inline-flex items-center rounded-full border border-border bg-primary-light px-3 py-1 text-xs font-medium text-primary">
              Bangladesh Bank · Assistant Director (ICT)
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">
              Practise like it is the real exam.
            </h1>
            <p className="max-w-xl text-lg text-muted">
              Full-length mock exams that behave like the real one: timed, marked with negative marking, and explained
              question by question. Free to start.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/sample-mock" className={buttonClass("primary", "md:h-11 md:px-6")}>
                Try a free sample
              </Link>
              <Link href="/signup" className={buttonClass("secondary", "md:h-11 md:px-6")}>
                Create a free account
              </Link>
            </div>
          </div>

          <div aria-hidden className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="rounded-xl border border-border bg-background p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Mock exam result</p>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <Clock className="size-3.5" /> 54:12 used
                </span>
              </div>
              <p className="mt-4 text-4xl font-semibold tracking-tight">
                74.5 <span className="text-base font-normal text-muted">/ 100</span>
              </p>
              <ul className="mt-5 space-y-4">
                {previewRows.map(([label, value]) => (
                  <li key={label}>
                    <div className="flex justify-between text-sm">
                      <span>{label}</span>
                      <span className="text-muted">{value}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-surface">
                      <div className="h-2 rounded-full bg-primary" style={{ width: value }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section aria-label="At a glance" className="border-b border-border bg-surface">
        <Container width="wide" className="grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {stats.map(([value, label]) => (
            <div key={label}>
              <p className="text-2xl font-semibold tracking-tight">{value}</p>
              <p className="text-sm text-muted">{label}</p>
            </div>
          ))}
        </Container>
      </section>

      <section aria-labelledby="features-title">
        <Container width="wide" className="space-y-8 py-14 lg:py-20">
          <div className="max-w-2xl space-y-2">
            <h2 id="features-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Everything you need to prepare
            </h2>
            <p className="text-muted">Built around the way the real exam is run and marked.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-xl border border-border bg-background p-5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="steps-title" className="border-y border-border bg-surface">
        <Container width="wide" className="space-y-8 py-14 lg:py-20">
          <h2 id="steps-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            How it works
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title} className="rounded-xl border border-border bg-background p-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="cta-title">
        <Container width="wide" className="py-14 lg:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-primary-light p-8 md:flex-row md:items-center">
            <div className="max-w-xl space-y-2">
              <h2 id="cta-title" className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                <Target className="size-6 text-primary" aria-hidden /> Ready for your first mock?
              </h2>
              <p className="text-muted">Start with a free sample, no card needed.</p>
            </div>
            <Link href="/signup" className={buttonClass("primary", "md:h-11 md:px-6")}>
              Create a free account
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
