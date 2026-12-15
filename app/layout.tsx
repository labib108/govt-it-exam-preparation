import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Anek_Bangla, Hind_Siliguri, Inter } from "next/font/google";
import { publicEnv } from "@/shared/config/env";
import { SITE_NAME } from "@/shared/config/seo";
import { Toaster } from "@/shared/ui/sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bengali = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

const display = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-anek",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv().NEXT_PUBLIC_SITE_URL),
  title: "Bangladesh Bank AD ICT — Live MCQ Exam",
  description: "Live MCQ mock exam with server-controlled time and marking.",
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_US" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bengali.variable} ${display.variable}`}>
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
