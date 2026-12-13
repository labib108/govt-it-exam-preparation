import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, Noto_Sans_Bengali } from "next/font/google";
import { Toaster } from "@/shared/ui/sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap" });

export const metadata: Metadata = {
  title: "Bangladesh Bank AD ICT — Live MCQ Exam",
  description: "Live MCQ mock exam with server-controlled time and marking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bengali.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only rounded-control bg-primary px-4 py-2 text-background focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50"
        >
          Skip to main content
        </a>
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
