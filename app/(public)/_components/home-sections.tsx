import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, ListChecks, ShieldCheck } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Container } from "@/shared/ui/container";
import { IconTile } from "@/shared/ui/icon-tile";
import { PageHeader } from "@/shared/ui/page-header";
import { Progress } from "@/shared/ui/progress";
import { Section } from "@/shared/ui/section";
import { StatCard } from "@/shared/ui/stat-card";

const stats = [
  ["১০০", "প্রতিটি পরীক্ষায় প্রশ্ন"],
  ["৬০ মিনিট", "সময়ের হিসাব রাখে সার্ভার"],
  ["নেগেটিভ", "আসল পরীক্ষার মতোই মার্কিং"],
  ["ফ্রি", "স্যাম্পল মক দিয়ে শুরু করুন"],
] as const;

const features = [
  { icon: ListChecks, title: "আসল পরীক্ষার ফরম্যাট", text: "১০০টি প্রশ্ন, ৬০ মিনিট, নেগেটিভ মার্কিং। বিষয়ভিত্তিক প্রশ্নের মিশ্রণও আসল পরীক্ষার মতোই।" },
  { icon: ShieldCheck, title: "সময় ও নম্বর সার্ভারে", text: "টাইমার আর নম্বর দেওয়া—দুটোই সার্ভারে হয়। তাই ফলাফল নিরপেক্ষ, কেউ বদলাতে পারে না।" },
  { icon: CheckCircle2, title: "ভুল থেকেই শেখা", text: "পরীক্ষা শেষে প্রতিটি প্রশ্নের সঠিক উত্তর আর ব্যাখ্যা দেখতে পাবেন।" },
  { icon: BarChart3, title: "দুর্বল জায়গা চিনুন", text: "বিষয় ও টপিকভিত্তিক সঠিকতার হার দেখে বুঝে নিন, এরপর কোনটা পড়তে হবে।" },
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
          <PageHeader
            size="hero"
            title="পরীক্ষার হলের মতো করেই প্র্যাকটিস করুন"
            description="১০০টি প্রশ্ন, ৬০ মিনিট, নেগেটিভ মার্কিং—ঠিক আসল পরীক্ষার মতো। পরীক্ষা শেষে প্রতিটি প্রশ্নের ব্যাখ্যা দেখে ভুলগুলো শুধরে নিন। শুরুটা একদম ফ্রি।"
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
          <StatCard key={label} label={label} value={value} tone="brand" />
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
        align="center"
        title="পরীক্ষার প্রস্তুতির সবকিছু এক জায়গায়"
        description="আসল পরীক্ষা যেভাবে নেওয়া হয়, যেভাবে নম্বর দেওয়া হয়—প্রস্তুতিও ঠিক সেভাবেই।"
        className="gap-10"
      >
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Card className="group relative h-full overflow-hidden border-t-4 border-t-primary transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <span
                  aria-hidden
                  className="absolute right-4 top-3 font-display text-5xl font-extrabold text-primary-light transition-colors group-hover:text-accent-light"
                >
                  {["০১", "০২", "০৩", "০৪"][i]}
                </span>
                <CardHeader className="relative">
                  <IconTile className="size-12 rounded-xl bg-primary text-background transition-colors group-hover:bg-ink [&_svg]:size-6">
                    <Icon aria-hidden />
                  </IconTile>
                  <CardTitle as="h3" className="pt-3 text-lg">
                    {title}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">{text}</CardDescription>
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
