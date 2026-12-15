import { pageMetadata } from "@/shared/config/seo";
import { BulletList } from "@/shared/ui/bullet-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Prose } from "@/shared/ui/prose";

export const metadata = pageMetadata({
  title: "About",
  description: "What this site is and how the mock exams work.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="About" />
      <Prose>
        <p>
          BB AD ICT Mock helps candidates practice for the Bangladesh Bank Assistant Director (ICT) written exam. It is an
          independent practice site and is not run by Bangladesh Bank.
        </p>
        <h2>How an exam works</h2>
        <BulletList className="text-base">
          <li>A mock has 100 questions and 60 minutes. The server starts and stops the clock.</li>
          <li>Questions are chosen at random by subject, following the exam&apos;s subject mix.</li>
          <li>Each answer is saved as you choose it, so a lost connection does not lose your work.</li>
          <li>A correct answer scores 1. A wrong answer loses a small negative mark. A skipped question scores 0.</li>
          <li>After you submit you see your score, the correct answers and explanations.</li>
        </BulletList>
      </Prose>
    </div>
  );
}
