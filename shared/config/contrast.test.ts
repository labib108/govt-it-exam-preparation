import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");
const token = (name: string) => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`missing token ${name}`);
  return m[1];
};

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("colour contrast (WCAG AA)", () => {
  const text: [string, string, string][] = [
    ["text", "background", "body text"],
    ["text", "surface", "text on surface"],
    ["muted", "background", "muted text"],
    ["muted", "surface", "muted text on surface"],
    ["primary", "background", "links"],
    ["background", "primary", "button label"],
    ["background", "primary-hover", "button label on hover"],
    ["primary", "primary-light", "answered question"],
    ["ink", "accent", "dark text on brass accent"],
    ["background", "ink", "light text on ink hero and footer"],
    ["highlight", "ink", "bright emerald on ink"],
    ["success", "success-bg", "success message"],
    ["danger", "danger-bg", "error message"],
    ["warning", "warning-bg", "warning and flagged"],
  ];
  for (const [fg, bg, what] of text) {
    it(`${what} (${fg} on ${bg}) is at least 4.5:1`, () => {
      expect(contrast(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("the form control border (muted) is at least 3:1 on white", () => {
    expect(contrast(token("muted"), token("background"))).toBeGreaterThanOrEqual(3);
  });
});
