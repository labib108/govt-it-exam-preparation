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
  ["র‍্যাংক", "দেখে নিন সারা বাংলাদেশে আপনার অবস্থান"],
] as const;

const features = [
  { icon: ListChecks, title: "আসল পরীক্ষার ফরম্যাট", text: "১০০টি প্রশ্ন, ৬০ মিনিট, নেগেটিভ মার্কিং। বিষয়ভিত্তিক প্রশ্নের মিশ্রণও আসল পরীক্ষার মতোই।" },
  { icon: ShieldCheck, title: "সময় ও নম্বর সার্ভারে", text: "টাইমার আর নম্বর দেওয়া—দুটোই সার্ভারে হয়। তাই ফলাফল নিরপেক্ষ, কেউ বদলাতে পারে না।" },
  { icon: CheckCircle2, title: "ভুল থেকেই শেখা", text: "পরীক্ষা শেষে প্রতিটি প্রশ্নের সঠিক উত্তর আর ব্যাখ্যা দেখতে পাবেন।" },
  { icon: BarChart3, title: "দুর্বল জায়গা চিনুন", text: "বিষয় ও টপিকভিত্তিক সঠিকতার হার দেখে বুঝে নিন, এরপর কোনটা পড়তে হবে।" },
] as const;

const steps = [
  ["ফ্রি অ্যাকাউন্ট খুলুন", "এক মিনিটেই সাইন আপ করে ড্যাশবোর্ডে ঢুকে পড়ুন।"],
  ["টাইমড মক দিন", "আসল পরীক্ষার মতো পরিবেশে ৬০ মিনিটে ১০০টি এমসিকিউর উত্তর দিন।"],
  ["রিভিউ করে এগিয়ে যান", "স্কোর দেখুন, প্রতিটি প্রশ্নের সঠিক উত্তর আর ব্যাখ্যা পড়ে নিন।"],
  ["দুর্বল টপিক পড়ুন", "যে টপিকে ভুল বেশি, সেগুলো আবার পড়ুন। তারপর নতুন মক দিয়ে নিজেকে যাচাই করুন।"],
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
      <Container width="wide" className="grid grid-cols-2 gap-4 py-8 lg:grid-cols-5">
        {stats.map(([value, label], i) => (
          <div key={label} className={i === stats.length - 1 ? "col-span-2 lg:col-span-1" : "col-span-1"}>
            <StatCard label={label} value={value} tone="brand" />
          </div>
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
        <Section
          id="steps-title"
          size="lg"
          align="center"
          title="শুরু করবেন যেভাবে"
          description="মাত্র চারটি ধাপ, তারপরেই আপনি তৈরি।"
          className="gap-12"
        >
          <ol className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 md:gap-8">
            {steps.map(([title, text], i) => (
              <li
                key={title}
                className={
                  "group relative flex flex-col items-center text-center " +
                  (i < steps.length - 1
                    ? "lg:after:absolute lg:after:left-1/2 lg:after:top-7 lg:after:w-[calc(100%+2rem)] lg:after:border-t-2 lg:after:border-dashed lg:after:border-primary/30"
                    : "")
                }
              >
                <span
                  aria-hidden
                  className="relative z-10 flex size-14 items-center justify-center rounded-full bg-primary font-display text-2xl font-extrabold text-background ring-8 ring-surface transition-colors group-hover:bg-ink"
                >
                  {["১", "২", "৩", "৪"][i]}
                </span>
                <Card className="mt-5 h-full w-full transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <CardHeader className="items-center">
                    <CardTitle as="h3" className="text-lg">
                      {title}
                    </CardTitle>
                    <CardDescription className="leading-relaxed">{text}</CardDescription>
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
      <div className="relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-12 text-center sm:px-12 sm:py-16">
        <div aria-hidden className="absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-highlight/20 blur-3xl" />
        <div aria-hidden className="absolute -bottom-28 -right-16 -z-10 size-72 rounded-full bg-accent/20 blur-3xl" />
        <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-background sm:text-4xl">
          আপনার প্রথম মক টেস্টের জন্য তৈরি?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-background/80">
          ফ্রি স্যাম্পল দিয়ে শুরু করুন। কোনো কার্ড বা পেমেন্ট ছাড়াই।
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-accent text-ink hover:bg-accent-hover">
            <Link href="/sample-mock">ফ্রি স্যাম্পল মক দিন</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background"
          >
            <Link href="/signup">ফ্রি অ্যাকাউন্ট খুলুন</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
