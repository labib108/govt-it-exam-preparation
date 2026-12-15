export const metadata = {
  title: "About",
  description: "What this site is and how the mock exams work.",
};

export default function AboutPage() {
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">About</h1>
      <p>
        BB AD ICT Mock helps candidates practice for the Bangladesh Bank Assistant Director (ICT) written exam. It is an independent
        practice site and is not run by Bangladesh Bank.
      </p>
      <h2 className="text-lg font-semibold">How an exam works</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>A mock has 100 questions and 60 minutes. The server starts and stops the clock.</li>
        <li>Questions are chosen at random by subject, following the exam&apos;s subject mix.</li>
        <li>Each answer is saved as you choose it, so a lost connection does not lose your work.</li>
        <li>A correct answer scores 1. A wrong answer loses a small negative mark. A skipped question scores 0.</li>
        <li>After you submit you see your score, the correct answers and explanations.</li>
      </ul>
    </article>
  );
}
