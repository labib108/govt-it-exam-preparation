import { getIdentity, homeFor, logOut } from "@/modules/identity";
import { SITE_NAME } from "@/shared/config/seo";
import { PublicLayout } from "@/shared/ui/layouts/public-layout";

const nav = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/cse-job-preparation", label: "CSE Job Preparation" },
  { href: "/question-bank", label: "Question Bank" },
  { href: "/circular", label: "Circular" },
  { href: "/contact", label: "Contact" },
] as const;

const footerLinks = [
  { href: "/syllabus", label: "Syllabus" },
  { href: "/sample-mock", label: "Free sample" },
  { href: "/pricing", label: "Pricing" },
  { href: "/notices", label: "Notices" },
  { href: "/about", label: "About" },
] as const;

const promo = { text: "Free sample mock: 10 questions, no account needed.", href: "/sample-mock", linkLabel: "Try it now" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const identity = await getIdentity();
  const account = identity
    ? { href: homeFor(identity.role), label: identity.role === "admin" ? "Administrator" : "Student", logoutAction: logOut }
    : null;
  return (
    <PublicLayout name={SITE_NAME} nav={nav} footerLinks={footerLinks} promo={promo} account={account}>
      {children}
    </PublicLayout>
  );
}
