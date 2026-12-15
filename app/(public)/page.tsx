import { pageMetadata } from "@/shared/config/seo";
import { Features, FinalCta, Hero, Stats, Steps } from "./_components/home-sections";

export const metadata = pageMetadata({
  title: "Bangladesh Bank AD ICT — Live MCQ Mock Exam",
  description:
    "Practice the Bangladesh Bank Assistant Director (ICT) written exam: 100 MCQs in 60 minutes, server-timed, marked with negative marking, with explanations and weak-topic tracking.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Stats />
      <Features />
      <Steps />
      <FinalCta />
    </>
  );
}
