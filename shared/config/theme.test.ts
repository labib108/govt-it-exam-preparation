import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const THEME_FILE = path.join("app", "globals.css");
const HEX = /#[0-9a-fA-F]{3,8}\b/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|css)$/.test(name) && !/\.test\.ts$/.test(name) ? [full] : [];
  });
}

describe("theme tokens", () => {
  it("keeps hex colors only in the Tailwind theme file", () => {
    const offenders = ["app", "modules", "shared"]
      .flatMap((d) => sourceFiles(path.join(root, d)))
      .map((f) => path.relative(root, f))
      .filter((f) => f !== THEME_FILE)
      .filter((f) => HEX.test(readFileSync(path.join(root, f), "utf8")));
    expect(offenders).toEqual([]);
  });

  it("defines every palette token from docs/ui.md", () => {
    const css = readFileSync(path.join(root, THEME_FILE), "utf8");
    for (const hex of ["#ffffff", "#f7f5ef", "#e4e0d2", "#10201a", "#5e6b64", "#06251c", "#097a57", "#086848", "#e6f6ef", "#c8b27a", "#f4eedc", "#10b981", "#15803d", "#f0fdf4", "#b91c1c", "#fef2f2", "#b45309", "#fffbeb"]) {
      expect(css.toLowerCase()).toContain(hex);
    }
  });
});
