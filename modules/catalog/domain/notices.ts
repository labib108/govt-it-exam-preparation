import { z } from "zod";

/** "Exam Date Announced!" -> "exam-date-announced". Empty if nothing usable is left. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

export const noticeSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  slug: z.string().trim().max(100).default(""),
  body: z.string().trim().min(1, "Text is required.").max(20_000),
  is_published: z.boolean(),
});

/** Validated notice with a usable slug (made from the title when left blank). */
export function parseNotice(input: unknown): { ok: true; value: z.infer<typeof noticeSchema> } | { ok: false; error: string } {
  const parsed = noticeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const slug = parsed.data.slug === "" ? slugify(parsed.data.title) : parsed.data.slug;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, error: "Web address may use lower case letters, numbers and hyphens only." };
  }
  return { ok: true, value: { ...parsed.data, slug } };
}
