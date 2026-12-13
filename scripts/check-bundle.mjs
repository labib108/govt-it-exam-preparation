// Fails if a server-only secret appears in the files sent to the browser.
// Build first with a sentinel key:
//   SUPABASE_SERVICE_ROLE_KEY=SENTINEL-... NEXT_DIST_DIR=.next-check npx next build
// then: node scripts/check-bundle.mjs .next-check SENTINEL-...
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const [dist = ".next", sentinel = process.env.SUPABASE_SERVICE_ROLE_KEY] = process.argv.slice(2);
if (!sentinel || sentinel.length < 8) {
  console.error("Pass the secret value to look for (or set SUPABASE_SERVICE_ROLE_KEY).");
  process.exit(2);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

// Everything under static/ is public. Server chunks live elsewhere.
const publicFiles = walk(path.join(dist, "static")).filter((f) => /\.(js|css|html|json|map|txt)$/.test(f));
const needles = [sentinel, "SUPABASE_SERVICE_ROLE_KEY", "service_role"];
const hits = [];
for (const file of publicFiles) {
  const text = readFileSync(file, "utf8");
  for (const n of needles) if (text.includes(n)) hits.push(`${file}: contains ${n === sentinel ? "the secret value" : n}`);
}
if (hits.length) {
  console.error(`FAIL: server-only values found in the client bundle\n${hits.join("\n")}`);
  process.exit(1);
}
console.log(`PASS: ${publicFiles.length} public files checked, no server-only secret found.`);
