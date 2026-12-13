import { describe, expect, it } from "vitest";
import { isSameOrigin } from "./origin";

describe("isSameOrigin", () => {
  it("accepts the site's own origin", () => {
    expect(isSameOrigin("https://exam.example.com", "exam.example.com")).toBe(true);
    expect(isSameOrigin("http://localhost:3400", "localhost:3400")).toBe(true);
  });
  it("refuses another site, even a look-alike", () => {
    expect(isSameOrigin("https://evil.example", "exam.example.com")).toBe(false);
    expect(isSameOrigin("https://exam.example.com.evil.example", "exam.example.com")).toBe(false);
  });
  it("refuses a missing or malformed origin or host", () => {
    expect(isSameOrigin(null, "exam.example.com")).toBe(false);
    expect(isSameOrigin("https://exam.example.com", null)).toBe(false);
    expect(isSameOrigin("not a url", "exam.example.com")).toBe(false);
    expect(isSameOrigin("null", "exam.example.com")).toBe(false);
  });
});
