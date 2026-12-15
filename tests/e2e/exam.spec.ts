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
  const parts = text.replace("Time left", "").trim().split(":").map(Number); // 1:00:00 or 59:05
  return parts.reduce((total, n) => total * 60 + n, 0);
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

/** At 360px the palette lives in a Sheet; open it before using the palette or the submit button. */
const openPalette = async (page: Page) => {
  const trigger = page.getByRole("button", { name: "Question palette" });
  if (await trigger.isVisible()) await trigger.click();
};

const openExam = async (page: Page) => {
  await page.goto("/dashboard");
  const card = page.locator('[data-slot="card"]', { has: page.getByRole("heading", { name: templateName }) });
  await card.getByRole("button", { name: /^(Start|Resume) exam$/ }).click();
  // a new attempt asks first; the popup lists the rules
  const rules = page.getByRole("alertdialog", { name: "You are about to enter the exam room" });
  if (await rules.isVisible().catch(() => false)) await rules.getByRole("button", { name: "OK, start exam" }).click();
  await expect(page).toHaveURL(/\/exam\/[0-9a-f-]{36}$/);
  await expect(page.getByText(/Question \d+ of 5/).first()).toBeVisible();
};

const statusOf = async (): Promise<string> => {
  const { data } = await admin()
    .from("attempts")
    .select("status, exam_templates!inner(name)")
    .eq("user_id", student.id)
    .eq("exam_templates.name", templateName)
    .order("started_at", { ascending: false })
    .limit(1)
    .single();
  return data!.status;
};

test("a full exam ends in a marked result and shows on the dashboard", async ({ page }) => {
  await logIn(page);
  await openExam(page);
  // B is the correct option of every seeded question: 3 right, 1 wrong, 1 skipped
  // all questions are on one page: no Next button
  const pick = async (question: number, n: number) =>
    page.locator(`section[aria-label="Question ${question} of 5"]`).getByRole("radio").nth(n).check();
  await expect(page.getByRole("button", { name: "Next", exact: true })).toHaveCount(0);
  await pick(1, 1);
  await pick(2, 1);
  await pick(3, 1);
  await pick(4, 0);
  await expect(page.getByTestId("save-status")).toHaveText("All answers saved");
  await openPalette(page);
  await page.getByRole("button", { name: "Submit exam" }).click();
  await page.getByRole("button", { name: "Yes, submit" }).click();

  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible();
  await expect(page.getByTestId("score")).toHaveText("2.75");
  await expect(page.getByTestId("correct")).toHaveText("3");
  await expect(page.getByTestId("wrong")).toHaveText("1");
  await expect(page.getByTestId("skipped")).toHaveText("1");
  await expect(page.getByText("3 of 5").first()).toBeVisible();
  await expect(page.getByText("60%").first()).toBeVisible();
  await expect(page.getByText("Correct answer", { exact: true })).toHaveCount(5);
  await expect(page.getByText("Your answer", { exact: true })).toHaveCount(1); // the wrong one
  await expect(page.getByText("You did not answer this question.")).toHaveCount(1);
  await expect(page.getByText("because")).toBeVisible(); // explanation of the seeded question
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);

  await page.getByRole("link", { name: "Back to dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Recent attempts" })).toBeVisible();
  await expect(page.getByRole("link", { name: /score 2\.75/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Weak topics" })).toBeVisible();
  await page.getByRole("link", { name: /score 2\.75/ }).click();
  await expect(page.getByTestId("score")).toHaveText("2.75"); // reopening shows the same result

  await page.goto("/dashboard/attempts");
  await expect(page.getByRole("heading", { name: "My attempts" })).toBeVisible();
  await expect(page.getByRole("link", { name: /View result for/ }).first()).toBeVisible();
  await page.getByRole("textbox", { name: "Search attempts" }).fill("no-such-exam");
  await page.keyboard.press("Enter");
  await expect(page.getByText("No attempts match")).toBeVisible();
});

test.describe.serial("leaving and refreshing", () => {
  test("a refresh with no answer leaves quietly, nothing is submitted, timer keeps running", async ({ page }) => {
    await logIn(page);
    await openExam(page);
    const before = await clockSeconds(page);
    expect(before).toBeLessThanOrEqual(3600);
    expect(before).toBeGreaterThan(3500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false); // 360px: nothing scrolls sideways

    await page.reload();
    await expect(page.getByText("Question 1 of 5")).toBeVisible();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    expect(await statusOf()).toBe("running");
    const after = await clockSeconds(page);
    expect(after).toBeLessThanOrEqual(before);
    expect(before - after).toBeLessThan(30);
  });

  test("copy, cut, paste and the context menu are blocked on the exam page", async ({ page }) => {
    await logIn(page);
    await openExam(page);
    const prevented = await page.evaluate(() =>
      ["copy", "cut", "paste", "contextmenu"].map((type) => {
        const e = new Event(type, { cancelable: true, bubbles: true });
        document.body.dispatchEvent(e);
        return e.defaultPrevented;
      }),
    );
    expect(prevented).toEqual([true, true, true, true]);
    await expect(page.getByTestId("question-text")).toHaveCSS("user-select", "none");
  });

  test("F5 with an answer asks first; staying keeps everything", async ({ page }) => {
    await logIn(page);
    await openExam(page);
    const q = (n: number) => page.locator(`section[aria-label="Question ${n} of 5"]`);
    await q(1).getByRole("radio").nth(1).check();
    await q(2).getByRole("button", { name: "Flag for review" }).click();
    await expect(page.getByTestId("save-status")).toHaveText("All answers saved");

    await page.keyboard.press("F5");
    const dialog = page.getByRole("alertdialog", { name: "Leave the exam?" });
    await expect(dialog).toContainText("submitted automatically");
    await dialog.getByRole("button", { name: "Stay in the exam" }).click();
    await expect(dialog).toHaveCount(0);
    expect(await statusOf()).toBe("running");
    await openPalette(page);
    await expect(page.getByRole("button", { name: "Question 2, flagged" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Question 1, (answered|current)$/ })).toBeVisible();
  });

  test("F5 then Leave submits the answered questions and ends the exam", async ({ page }) => {
    await logIn(page);
    await openExam(page);
    await page.getByRole("radio").nth(1).check();
    await expect(page.getByTestId("save-status")).toHaveText("All answers saved");
    await page.keyboard.press("F5");
    await page.getByRole("alertdialog", { name: "Leave the exam?" }).getByRole("button", { name: "OK, leave and submit" }).click();
    await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible();
    expect(await statusOf()).toBe("submitted");
  });

  test("the browser's own refresh with an answer shows the leave warning and submits", async ({ page }) => {
    await logIn(page);
    await openExam(page); // new attempt: the earlier one is finished
    await page.getByRole("radio").nth(0).check();
    await expect(page.getByTestId("save-status")).toHaveText("All answers saved");
    let warned = false;
    page.once("dialog", async (dialog) => {
      warned = dialog.type() === "beforeunload";
      await dialog.accept();
    });
    await page.reload();
    expect(warned).toBe(true);
    // The leave request is sent while the page unloads, so it can land just after the reload.
    await expect.poll(statusOf, { timeout: 10_000 }).toBe("submitted");
    await page.reload();
    await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible();
  });
});

test("submit asks for confirmation, then finishes the exam", async ({ page }) => {
  await logIn(page);
  await openExam(page);
  await page.getByRole("radio").nth(1).check();
  await openPalette(page);
  await page.getByRole("button", { name: "Submit exam" }).click();
  await expect(page.getByRole("alertdialog", { name: "Submit this exam?" })).toContainText("You answered 1 of 5");
  await page.getByRole("button", { name: "Keep working" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);

  await openPalette(page);
  await page.getByRole("button", { name: "Submit exam" }).click();
  await page.getByRole("button", { name: "Yes, submit" }).click();
  await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByText("Submitted").first()).toBeVisible();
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
  await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible();
  expect((await svc.from("attempts").select("status").eq("id", data!.id).single()).data!.status).toBe("auto_submitted");
  await svc.from("attempts").delete().eq("id", data!.id);
  await svc.from("exam_templates").delete().eq("id", t);
});
