import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { signUp } from "@/modules/identity";
import { pageMetadata } from "@/shared/config/seo";
import { AuthForm } from "@/shared/ui/auth-form";
import { Button } from "@/shared/ui/button";
import { AuthLayout } from "@/shared/ui/layouts/auth-layout";

export const metadata = pageMetadata({
  title: "Sign up",
  description: "Create a free account to take full mock exams.",
  path: "/signup",
});

const benefits = [
  "ফ্রি স্যাম্পল মক, কোনো কার্ড লাগবে না",
  "আসল পরীক্ষার মতো ১০০ প্রশ্ন, ৬০ মিনিট",
  "প্রতিটি প্রশ্নের ব্যাখ্যা আর দুর্বল টপিকের হিসাব",
] as const;

export default function SignUpPage() {
  return (
    <AuthLayout
      title="ফ্রি অ্যাকাউন্ট খুলুন"
      description="এক মিনিটেই তৈরি হয়ে যাবে। তারপর সরাসরি মক টেস্টে ঢুকে পড়ুন।"
      aside={
        <>
          <p className="font-display text-3xl font-extrabold leading-tight">আপনার প্রস্তুতি শুরু হোক আজই</p>
          <ul className="space-y-4">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3 text-background/85">
                <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-highlight" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </>
      }
      footer={
        <>
          আগেই অ্যাকাউন্ট আছে?
          <Button asChild variant="link" className="px-1">
            <Link href="/login">লগ ইন করুন</Link>
          </Button>
        </>
      }
    >
      <AuthForm
        action={signUp}
        submitLabel="সাইন আপ করুন"
        withName
        labels={{ name: "আপনার নাম", email: "ইমেইল", password: "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" }}
      />
    </AuthLayout>
  );
}
