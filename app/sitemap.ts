import type { MetadataRoute } from "next";
import { publicEnv } from "@/shared/config/env";

const paths = [
  "",
  "/cse-job-preparation",
  "/question-bank",
  "/circular",
  "/about",
  "/syllabus",
  "/questions",
  "/sample-mock",
  "/pricing",
  "/notices",
  "/contact",
  "/login",
  "/signup",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicEnv().NEXT_PUBLIC_SITE_URL;
  return paths.map((p) => ({ url: `${base}${p}` }));
}
