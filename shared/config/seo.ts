import type { Metadata } from "next";

export const SITE_NAME = "Govt. ICT Mock";

/**
 * Metadata for one public page: title, description, canonical URL and Open Graph.
 * Next replaces `openGraph` as a whole per page, so every page sets the full object here.
 * `path` is relative to `metadataBase` (set in the root layout), for example "/about".
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website", locale: "en_US" },
    twitter: { card: "summary", title, description },
  };
}
