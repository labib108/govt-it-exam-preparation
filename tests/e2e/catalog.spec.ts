import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import "../integration/setup";
import { admin, createUser, deleteUser, type TestUser } from "../integration/helpers";

const tag = randomUUID().slice(0, 8);
const subject = `E2E Subject ${tag}`;
const topic = `E2E Topic ${tag}`;
let boss: TestUser;

async function logInAsAdmin(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(boss.email);
  await page.getByLabel("Password").fill("test-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.beforeAll(async () => {
  boss = await createUser("admin");
});

test.afterAll(async () => {
  const svc = admin();
  await svc.from("exam_templates").delete().like("name", `%${tag}%`);
  await svc.from("questions").delete().like("text", `%${tag}%`);
  await svc.from("topics").delete().like("name", `%${tag}%`);
  await svc.from("subjects").delete().like("name", `%${tag}%`);
  await deleteUser(boss.id);
});

test.describe.serial("admin catalog", () => {
  test("adds a subject and a topic", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/subjects");
    await page.getByLabel("Name", { exact: true }).fill(subject);
    await page.getByRole("button", { name: "Add subject" }).click();
    await expect(page.getByRole("heading", { name: subject })).toBeVisible();

    const newTopic = page.getByLabel(`New topic in ${subject}`);
    await newTopic.fill(topic);
    await newTopic.locator("xpath=ancestor::form").getByRole("button", { name: "Add topic" }).click();
    await expect(page.locator(`input[value="${topic}"]`)).toBeVisible();
  });

  test("adds a question with four options", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/questions/new");
    await page.getByLabel("Topic", { exact: true }).selectOption({ label: topic });
    await page.getByLabel("Question", { exact: true }).fill(`What is 2+2? ${tag}`);
    await page.getByLabel("Option A", { exact: true }).fill("3");
    await page.getByLabel("Option B", { exact: true }).fill("4");
    await page.getByLabel("Option C", { exact: true }).fill("5");
    await page.getByLabel("Option D", { exact: true }).fill("6");
    await page.getByLabel("Option B is correct").check();
    await page.getByRole("button", { name: "Save question" }).click();
    await expect(page).toHaveURL(/\/admin\/questions$/);
    await expect(page.getByText(`What is 2+2? ${tag}`)).toBeVisible();
  });

  test("previews, imports, flags duplicates with their location, and undoes an import", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/questions/import");
    const header = "subject,topic,question,A,B,C,D,correct,explanation";
    const file = (name: string, csv: string) =>
      page.setInputFiles("#file", { name, mimeType: "text/csv", buffer: Buffer.from(csv) });

    // a bad file is rejected at preview and nothing is saved
    await file("bad.csv", `${header}\n${subject},${topic},Bad row ${tag},1,2,3,4,Z,`);
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByText("Nothing was imported")).toBeVisible();
    await expect(page.getByText("Line 2: correct must be A, B, C or D")).toBeVisible();

    // a good file: preview first, then import
    const good =
      `${header}\n` +
      `${subject},${topic},Imported one ${tag},a,b,c,d,A,\n` +
      `${subject},${topic},"Imported, two ${tag}",a,b,c,d,C,why`;
    await file(`first-${tag}.csv`, good);
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByRole("region", { name: "Preview" })).toContainText("2 new");
    await page.getByRole("button", { name: "Import 2 new question(s)" }).click();
    await expect(page.getByText("Imported 2 new question(s).")).toBeVisible();

    // the same rows again: every one is a duplicate and the preview says where it lives
    await file(`second-${tag}.csv`, good);
    await page.getByRole("button", { name: "Preview" }).click();
    const dupes = page.getByRole("list", { name: "Duplicates" });
    await expect(dupes).toContainText(`Already in ${subject} › ${topic} (imported from "first-${tag}.csv"`);
    await expect(page.getByText("Nothing new to import.")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Import \d+ new/ })).toHaveCount(0);

    // changing the file after a preview removes the import button until previewed again
    await file(`third-${tag}.csv`, `${header}\n${subject},${topic},Imported three ${tag},a,b,c,d,B,`);
    await expect(page.getByRole("button", { name: /^Import \d+ new/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByRole("region", { name: "Preview" })).toContainText("1 new");

    // history lists the first import; undo needs the checkbox, then removes its questions
    await page.goto("/admin/questions/import");
    const entry = page.getByRole("listitem").filter({ hasText: `first-${tag}.csv` });
    await expect(entry).toContainText("2 imported");
    await entry.getByRole("button", { name: "Undo import" }).click();
    await expect(entry.getByText("Tick the box to confirm.")).toBeVisible();
    await entry.getByLabel("Delete the 2 question(s) from this import").check();
    await entry.getByRole("button", { name: "Undo import" }).click();
    await expect(entry).toContainText("Undone");
    await expect(entry.getByRole("button", { name: "Undo import" })).toHaveCount(0);

    await page.goto(`/admin/questions?q=${encodeURIComponent("Imported")}`);
    await expect(page.getByText(`Imported one ${tag}`)).toHaveCount(0);
  });

  test("creates an exam template with a valid mix and rejects a bad one", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/templates/new");
    await page.getByLabel("Name", { exact: true }).fill(`Template ${tag}`);
    await page.getByLabel("Total questions").fill("10");
    await page.getByLabel(subject, { exact: true }).fill("7");
    await page.getByRole("button", { name: "Save template" }).click();
    await expect(page.getByText("add up to 7, but total questions is 10")).toBeVisible();

    await page.getByLabel(subject, { exact: true }).fill("10");
    await page.getByRole("button", { name: "Save template" }).click();
    await expect(page).toHaveURL(/\/admin\/templates$/, { timeout: 20_000 });
    await expect(page.getByText(`Template ${tag}`)).toBeVisible();
  });
});

test("a student cannot open admin catalog pages", async ({ page }) => {
  const student = await createUser("student");
  try {
    await page.goto("/login");
    await page.getByLabel("Email").fill(student.email);
    await page.getByLabel("Password").fill("test-password-123");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    for (const path of ["/admin/subjects", "/admin/questions", "/admin/questions/import", "/admin/templates"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/dashboard$/);
    }
  } finally {
    await deleteUser(student.id);
  }
});
