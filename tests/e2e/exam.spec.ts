import { expect, test, type Page } from "@playwright/test";
import "../integration/setup";
import { admin, createUser, deleteUser, seedMixTemplate, seedQuestion, seedQuestions, type TestUser } from "../integration/helpers";

let student: TestUser;
let templateName: string;
let subjectId: string;

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(student.email);
  await page.getByLabel("Password").fill("test-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

const clockSeconds = async (page: Page) => {
  const text = (await page.getByTestId("timer").textContent()) ?? "";
  const [m, s] = text.replace("Time left", "").trim().split(":").slice(-2).map(Number);
  return m * 60 + s;
};

test.beforeAll(async () => {
  student = await createUser("student");
  const seed = await seedQuestion();
  subjectId = seed.subjectId;
  await seedQuestions(seed.topicId, 4); // 5 questions
  const id = await seedMixTemplate({ mix: { [subjectId]: 5 } });
  templateName = (await admin().from("exam_templates").select("name").eq("id", id).single()).data!.name;
});

test.afterAll(async () => {
  const svc = admin();
  await svc.from("attempts").delete().eq("user_id", student.id);
  await svc.from("exam_templates").delete().eq("name", templateName);
  await deleteUser(student.id);
});

test.use({ viewport: { width: 360, height: 740 } });

test("a refresh mid-exam keeps answers, flags and the timer", async ({ page }) => {
  await logIn(page);
  const card = page.locator("div", { has: page.getByRole("heading", { name: templateName }) }).last();
  await card.getByRole("button", { name: "Start exam" }).click();
  await expect(page).toHaveURL(/\/exam\/[0-9a-f-]{36}$/);
  await expect(page.getByText("Question 1 of 5")).toBeVisible();

  // answer 1 and 3, flag 2
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Flag for review" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio").nth(2).check();
  await expect(page.getByTestId("save-status")).toHaveText("All answers saved");

  await expect(page.getByRole("button", { name: "Question 1, answered" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 2, flagged" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 3, current" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 4, not answered" })).toBeVisible();

  const before = await clockSeconds(page);
  expect(before).toBeLessThanOrEqual(3600);
  expect(before).toBeGreaterThan(3500);

  // 360px: nothing scrolls sideways
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);

  await page.reload();
  await expect(page.getByText("Question 1 of 5")).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 1, current" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 3, answered" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 2, flagged" })).toBeVisible();
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  const after = await clockSeconds(page);
  expect(after).toBeLessThanOrEqual(before);
  expect(before - after).toBeLessThan(30);

  // the same exam resumes from the dashboard
  await page.goto("/dashboard");
  const again = page.locator("div", { has: page.getByRole("heading", { name: templateName }) }).last();
  await again.getByRole("button", { name: "Resume exam" }).click();
  await expect(page.getByText("Question 1 of 5")).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 3, answered" })).toBeVisible();
});

test("submit asks for confirmation, then finishes the exam", async ({ page }) => {
  await logIn(page);
  await page.goto("/dashboard");
  await page.locator("div", { has: page.getByRole("heading", { name: templateName }) }).last()
    .getByRole("button", { name: "Resume exam" }).click();
  await page.getByRole("button", { name: "Submit exam" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("You answered 2 of 5");
  await page.getByRole("button", { name: "Keep working" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);

  await page.getByRole("button", { name: "Submit exam" }).click();
  await page.getByRole("button", { name: "Yes, submit" }).click();
  await expect(page.getByRole("heading", { name: "Exam finished" })).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByText("Submitted")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start exam" }).first()).toBeVisible();
});

test("an exam whose time ran out is closed when opened", async ({ page }) => {
  const seed = await seedQuestion();
  const t = await seedMixTemplate({ mix: { [seed.subjectId]: 1 } });
  const svc = admin();
  const { data } = await svc
    .from("attempts")
    .insert({
      user_id: student.id,
      template_id: t,
      started_at: new Date(Date.now() - 120_000).toISOString(),
      ends_at: new Date(Date.now() - 60_000).toISOString(),
    })
    .select("id")
    .single();
  await svc.from("attempt_questions").insert({ attempt_id: data!.id, question_id: seed.questionId, position: 1 });
  await logIn(page);
  await page.goto(`/exam/${data!.id}`);
  await expect(page.getByRole("heading", { name: "Exam finished" })).toBeVisible();
  expect((await svc.from("attempts").select("status").eq("id", data!.id).single()).data!.status).toBe("auto_submitted");
  await svc.from("attempts").delete().eq("id", data!.id);
  await svc.from("exam_templates").delete().eq("id", t);
});
