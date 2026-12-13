import { publicEnv } from "@/shared/config/env";

export const metadata = {
  title: "Contact",
  description: "How to reach us.",
};

export default function ContactPage() {
  const email = publicEnv().NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Contact</h1>
      {email ? (
        <p>
          Questions, mistakes in a question, or ideas? Write to{" "}
          <a href={`mailto:${email}`} className="text-primary underline">
            {email}
          </a>
          .
        </p>
      ) : (
        <p className="text-muted">Contact details are coming soon.</p>
      )}
    </div>
  );
}
