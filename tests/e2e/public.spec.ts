import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import "../integration/setup";
import { admin, seedQuestion, seedQuestions } from "../integration/helpers";

const tag = randomUUID().slice(0, 8);
let subjectName = "";
let topicName = "";

test.beforeAll(async () => {
  const svc = admin();
  const q = await seedQuestion();
  await seedQuestions(q.topicId, 12); // enough for a 10-question sample
  subjectName = (await svc.from("subjects").select("name").eq("id", q.subjectId).single()).data!.name;
  topicName = (await svc.from("topics").select("name").eq("id", q.topicId).single()).data!.name;
  await svc.from("notices").insert([
    { title: `Published ${tag}`, slug: `published-${tag}`, body: `Line one\n<script>window.hacked=1</script>`, is_published: true },
    { title: `Draft ${tag}`, slug: `draft-${tag}`, body: "secret", is_published: false },
  ]);
});

test.afterAll(async () => {
  await admin().from("notices").delete().like("slug", `%-${tag}`);
});

test.describe("public pages", () => {
  const pages: [string, string][] = [
    ["/", "পরীক্ষার হলের মতো করেই প্র্যাকটিস করুন"],
    ["/cse-job-preparation", "CSE Job Preparation"],
    ["/questions", "Questions"],
    ["/question-bank", "Question Bank"],
    ["/circular", "Circular"],
    ["/about", "About"],
    ["/syllabus", "Syllabus"],
    ["/sample-mock", "Free sample mock"],
    ["/pricing", "Pricing"],
    ["/notices", "Notices"],
    ["/contact", "Contact"],
    ["/login", "Log in"],
    ["/signup", "ফ্রি অ্যাকাউন্ট খুলুন"],
  ];

  for (const [path, heading] of pages) {
    test(`${path} opens for a visitor with its heading and a title`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
      await expect(page).toHaveTitle(/.+/);
      await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    });
  }

  test("the main menu reaches the other pages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Question Bank" }).click();
    await expect(page).toHaveURL(/\/question-bank$/);
  });

  test("every public page fits a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const [path] of pages) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), path).toBe(false);
    }
  });

  test("the header, promo bar and footer show on every page", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("note").getByRole("link", { name: "Sign up free" })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "প্রস্তুতি" }).getByRole("link", { name: "Pricing" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Home" })).toBeVisible();
  });

  test("the mobile menu opens, lists the pages and closes after a choice", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog");
    await expect(menu.getByRole("link", { name: "Question Bank" })).toBeVisible();
    await menu.getByRole("link", { name: "Circular" }).click();
    await expect(page).toHaveURL(/\/circular$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("pages carry a canonical link and Open Graph tags", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pricing$/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Pricing");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/pricing$/);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", /.+/);
  });

  test("the syllabus lists subjects and topics", async ({ page }) => {
    await page.goto("/syllabus");
    await expect(page.getByRole("heading", { name: subjectName })).toBeVisible();
    await expect(page.getByText(topicName)).toBeVisible();
  });

  test("robots.txt and sitemap.xml are served", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Disallow: /admin");
    const sitemap = await request.get("/sitemap.xml");
    const xml = await sitemap.text();
    for (const path of ["/sample-mock", "/question-bank", "/circular", "/cse-job-preparation"]) {
      expect(xml).toContain(path);
    }
  });
});

test.describe("questions page", () => {
  test("shows static examples and Start exam sends a visitor to login", async ({ page }) => {
    await page.goto("/questions");
    await expect(page.getByRole("heading", { name: "Questions", level: 1 })).toBeVisible();
    await page.getByRole("radio", { name: /Transport/ }).click();
    await expect(page.getByText("Correct answer").first()).toBeVisible();
    await expect(page.getByText("Your answer")).toBeVisible();
    await expect(page.getByText("Explanation", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Start exam" }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("question bank", () => {
  test("logged-out visitor sees exam names only and is sent to login", async ({ page }) => {
    await page.goto("/question-bank");
    await expect(page.getByRole("heading", { name: "Question Bank", level: 1 })).toBeVisible();
    await expect(page.getByText(/Which of the following|Correct answer/i)).toHaveCount(0);
    const exam = page.getByRole("link", { name: "Exam" }).first();
    if (await exam.count()) {
      await exam.click();
      await expect(page).toHaveURL(/\/login/);
    }
  });
});

test.describe("notices", () => {
  test("lists published notices only and opens one as plain text", async ({ page }) => {
    await page.goto("/notices");
    await expect(page.getByRole("link", { name: `Published ${tag}` })).toBeVisible();
    await expect(page.getByText(`Draft ${tag}`)).toHaveCount(0);

    await page.getByRole("link", { name: `Published ${tag}` }).click();
    await expect(page.getByRole("heading", { name: `Published ${tag}` })).toBeVisible();
    await expect(page.getByText("<script>window.hacked=1</script>")).toBeVisible(); // shown, not run
    expect(await page.evaluate(() => (window as unknown as { hacked?: number }).hacked)).toBeUndefined();
  });

  test("a draft notice is not found", async ({ page }) => {
    await page.goto(`/notices/draft-${tag}`);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expect(page.getByText("secret")).toHaveCount(0);
  });
});

test.describe("free sample mock", () => {
  test("a visitor answers, checks and sees the score and explanations", async ({ page }) => {
    await page.goto("/sample-mock");
    const html = await page.content();
    expect(html).not.toMatch(/is_correct|isCorrect/);
    await expect(page.getByRole("radio")).toHaveCount(40);

    for (const radio of (await page.getByRole("radio").all()).filter((_, i) => i % 4 === 1).slice(0, 6)) await radio.check();
    await page.getByRole("button", { name: "Check my answers" }).click();

    await expect(page.getByTestId("sample-score")).toContainText(/You got \d+ of 10 correct\. \d+ wrong, 4 skipped\./);
    await expect(page.getByText("Correct answer", { exact: true })).toHaveCount(10);
    await expect(page.getByRole("button", { name: "Check my answers" })).toHaveCount(0);
  });
});
