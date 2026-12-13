import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/legacy-card";

export const metadata = {
  title: "Bangladesh Bank AD ICT — Live MCQ Mock Exam",
  description:
    "Practice the Bangladesh Bank Assistant Director (ICT) written exam: 100 MCQs in 60 minutes, server-timed, marked with negative marking, with explanations and weak-topic tracking.",
};

const features = [
  ["Real exam format", "100 questions, 60 minutes, negative marking, chosen by subject mix."],
  ["Server-controlled", "The timer and the marking run on the server, so your result is fair and cannot be changed."],
  ["Learn from mistakes", "Every question comes back with the correct answer and an explanation."],
  ["Find weak topics", "Accuracy by subject and topic shows what to study next."],
] as const;

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold sm:text-4xl">Bangladesh Bank AD ICT — Live MCQ Exam</h1>
        <p className="max-w-2xl text-lg text-muted">
          Practice with full-length mock exams that behave like the real one. Free to start.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/sample-mock" className={buttonClass("primary")}>
            Try a free sample
          </Link>
          <Link href="/signup" className={buttonClass("secondary")}>
            Create a free account
          </Link>
        </div>
      </section>
      <section aria-label="Features" className="grid gap-4 sm:grid-cols-2">
        {features.map(([title, text]) => (
          <Card key={title}>
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1 text-muted">{text}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
