import { describe, expect, it } from "vitest";
import { parseNotice, slugify } from "./notices";

describe("slugify", () => {
  it("makes a lower case hyphenated address", () => {
    expect(slugify("Exam Date Announced!")).toBe("exam-date-announced");
  });
  it("drops leading and trailing separators and collapses runs", () => {
    expect(slugify("  --Hello,   World--  ")).toBe("hello-world");
  });
  it("returns an empty string for text with no latin letters or digits", () => {
    expect(slugify("পরীক্ষার নোটিশ")).toBe("");
  });
  it("is at most 100 characters and never ends with a hyphen", () => {
    const s = slugify(`${"a".repeat(99)} b`);
    expect(s.length).toBeLessThanOrEqual(100);
    expect(s.endsWith("-")).toBe(false);
  });
});

describe("parseNotice", () => {
  const base = { title: "Hello World", slug: "", body: "Text", is_published: true };

  it("makes the address from the title when it is blank", () => {
    expect(parseNotice(base)).toMatchObject({ ok: true, value: { slug: "hello-world" } });
  });
  it("keeps a given address", () => {
    expect(parseNotice({ ...base, slug: "my-post" })).toMatchObject({ ok: true, value: { slug: "my-post" } });
  });
  it("rejects a bad address", () => {
    expect(parseNotice({ ...base, slug: "Not Ok" })).toMatchObject({ ok: false });
  });
  it("needs an address when the title has no latin letters", () => {
    expect(parseNotice({ ...base, title: "পরীক্ষা" })).toMatchObject({ ok: false });
    expect(parseNotice({ ...base, title: "পরীক্ষা", slug: "pariksha" })).toMatchObject({ ok: true });
  });
  it("rejects an empty title or text", () => {
    expect(parseNotice({ ...base, title: "  " })).toMatchObject({ ok: false });
    expect(parseNotice({ ...base, body: "" })).toMatchObject({ ok: false });
  });
});
