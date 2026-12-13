import type { MetadataRoute } from "next";
import { publicEnv } from "@/shared/config/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/exam", "/results", "/api"] },
    sitemap: `${publicEnv().NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
