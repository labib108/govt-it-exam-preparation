// Smoke test for a running site (local or deployed): node scripts/smoke.mjs https://your-site.vercel.app
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
  if (!ok) failed++;
};
const get = (p, init) => fetch(base + p, { redirect: "manual", ...init });

for (const [p, text] of [
  ["/", "Bangladesh Bank AD ICT"],
  ["/about", "About"],
  ["/syllabus", "Syllabus"],
  ["/pricing", "Pricing"],
  ["/notices", "Notices"],
  ["/contact", "Contact"],
  ["/login", "Log in"],
  ["/signup", "Create your account"],
  ["/sample-mock", "Free sample mock"],
]) {
  const res = await get(p);
  const body = await res.text();
  check(`${p} opens`, res.status === 200 && body.includes(text), `status ${res.status}`);
}

const sample = await (await get("/sample-mock")).text();
check("sample mock never carries is_correct", !/is_correct|isCorrect/.test(sample));

for (const p of ["/dashboard", "/admin", "/exam/00000000-0000-4000-8000-000000000000", "/results/00000000-0000-4000-8000-000000000000"]) {
  const res = await get(p);
  const to = res.headers.get("location") ?? "";
  check(`${p} sends a logged-out visitor to login`, [302, 303, 307, 308].includes(res.status) && to.endsWith("/login"), `status ${res.status} ${to}`);
}

const leave = await get("/api/exam/00000000-0000-4000-8000-000000000000/leave", { method: "POST", body: "{}" });
check("leave route refuses a request with no origin", leave.status === 403 || [302, 307, 308].includes(leave.status), `status ${leave.status}`);

const robots = await get("/robots.txt");
check("robots.txt hides private areas", (await robots.text()).includes("Disallow: /admin"));
const sitemap = await get("/sitemap.xml");
check("sitemap.xml is served", sitemap.status === 200);

const home = await get("/");
for (const [h, v] of [["x-content-type-options", "nosniff"], ["x-frame-options", "DENY"], ["referrer-policy", null]]) {
  const got = home.headers.get(h);
  check(`header ${h}`, v ? got === v : !!got, `got ${got}`);
}
if (base.startsWith("https://")) check("header strict-transport-security", !!home.headers.get("strict-transport-security"));

const missing = await get("/this-page-does-not-exist");
check("unknown page shows not-found", (await missing.text()).includes("Page not found"));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll smoke checks passed");
process.exit(failed ? 1 : 0);
