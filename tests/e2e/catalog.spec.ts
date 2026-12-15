import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import "../integration/setup";
import { admin, createUser, deleteUser, seedQuestions, type TestUser } from "../integration/helpers";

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

async function choose(page: Page, label: string, option: string) {
  await page.getByLabel(label, { exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

async function search(page: Page, placeholder: string, text: string) {
  await page.getByRole("searchbox", { name: placeholder }).or(page.getByPlaceholder(placeholder)).fill(text);
  await page.getByRole("button", { name: "Search", exact: true }).click();
}

test.describe.serial("admin catalog", () => {
  test("adds a subject and a topic", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/subjects/new");
    await page.getByLabel("Name", { exact: true }).fill(subject);
    await page.getByRole("button", { name: "Save subject", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/subjects/);
    await search(page, "Search subjects", subject);
    await expect(page.getByRole("link", { name: subject })).toBeVisible();

    await page.goto("/admin/topics/new");
    await choose(page, "Subject", subject);
    await page.getByLabel("Name", { exact: true }).fill(topic);
    await page.getByRole("button", { name: "Save topic", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/topics/);
    await search(page, "Search topics", topic);
    await expect(page.getByRole("link", { name: topic })).toBeVisible();
  });

  test("finds a subject by typing in the topic form's subject list", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/topics/new");
    await page.getByLabel("Subject", { exact: true }).click();
    await page.getByPlaceholder("Search subjects…").fill(subject);
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.getByRole("option", { name: subject, exact: true }).click();
    await expect(page.getByLabel("Subject", { exact: true })).toHaveText(subject);
    await page.getByLabel("Subject", { exact: true }).click();
    await page.getByPlaceholder("Search subjects…").fill("no-such-subject-zzz");
    await expect(page.getByText("Nothing found.")).toBeVisible();
  });

  test("shows field errors and does not save an empty question", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/questions/new");
    await page.getByRole("button", { name: "Save question" }).click();
    await expect(page.getByText("Choose a subject.")).toBeVisible();
    await expect(page.getByText("Question text is required.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/questions\/new$/);
  });

  test("adds a question with four options and a live preview", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/questions/new");
    await choose(page, "Subject", subject);
    await choose(page, "Topic", topic);
    await page.getByLabel("Question", { exact: true }).fill(`What is 2+2? ${tag}`);
    await page.getByLabel("Option A", { exact: true }).fill("3");
    await page.getByLabel("Option B", { exact: true }).fill("4");
    await page.getByLabel("Option C", { exact: true }).fill("5");
    await page.getByLabel("Option D", { exact: true }).fill("6");
    await page.getByLabel("Option B is correct").click();
    await expect(page.getByLabel("Live preview")).toContainText(`What is 2+2? ${tag}`);
    await expect(page.getByLabel("Live preview")).toContainText("Correct");
    await page.getByRole("button", { name: "Save question" }).click();
    await expect(page).toHaveURL(/\/admin\/questions/);
    await search(page, "Search questions", tag);
    await expect(page.getByRole("link", { name: `What is 2+2? ${tag}` })).toBeVisible();
  });

  test("save and add another keeps the page and clears the text", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/questions/new");
    await choose(page, "Subject", subject);
    await choose(page, "Topic", topic);
    await page.getByLabel("Question", { exact: true }).fill(`Another one ${tag}`);
    for (const l of ["A", "B", "C", "D"]) await page.getByLabel(`Option ${l}`, { exact: true }).fill(l.toLowerCase());
    await page.getByLabel("Option A is correct").click();
    await page.getByRole("button", { name: "Save & add another" }).click();
    await expect(page.getByText("Question saved.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/questions\/new$/);
    await expect(page.getByLabel("Question", { exact: true })).toHaveValue("");
  });

  test("filters the question list and deletes in bulk after confirming", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto(`/admin/questions?q=${encodeURIComponent(tag)}`);
    await expect(page.getByRole("link", { name: `Another one ${tag}` })).toBeVisible();
    await page.getByLabel("Select all rows on this page").check();
    await expect(page.getByText("2 selected")).toBeVisible();
    await page.getByRole("button", { name: "Delete selected" }).click();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("link", { name: `Another one ${tag}` })).toBeVisible();
    await page.getByRole("button", { name: "Delete selected" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText(/No questions match/)).toBeVisible();
  });

  test("previews, imports, flags duplicates with their location, and undoes an import", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/imports/new");
    const header = "subject,topic,question,A,B,C,D,correct,explanation";
    const file = (name: string, csv: string) =>
      page.setInputFiles("#file", { name, mimeType: "text/csv", buffer: Buffer.from(csv) });

    // a bad file is rejected at preview and nothing is saved
    await file("bad.csv", `${header}\n${subject},${topic},Bad row ${tag},1,2,3,4,Z,`);
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByText("Nothing was imported")).toBeVisible();
    await expect(page.getByRole("cell", { name: "correct must be A, B, C or D" })).toBeVisible();

    // a good file: preview first, then import
    const good =
      `${header}\n` +
      `${subject},${topic},Imported one ${tag},a,b,c,d,A,\n` +
      `${subject},${topic},"Imported, two ${tag}",a,b,c,d,C,why`;
    await file(`first-${tag}.csv`, good);
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByText(`Preview: first-${tag}.csv`)).toBeVisible();
    await expect(page.getByRole("row", { name: /New 2 Will be added/ })).toBeVisible();
    await page.getByRole("button", { name: "Import 2 new question(s)" }).click();
    await expect(page.getByText("Imported 2 new question(s).")).toBeVisible();

    // the same rows again: every one is a duplicate and the preview says where it lives
    await file(`second-${tag}.csv`, good);
    await page.getByRole("button", { name: "Preview" }).click();
    const dupes = page.getByRole("table", { name: "Duplicates" });
    await expect(dupes).toContainText(`Already in ${subject} › ${topic} (imported from "first-${tag}.csv"`);
    await expect(page.getByText("Nothing new to import.")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Import \d+ new/ })).toHaveCount(0);

    // changing the file after a preview removes the import button until previewed again
    await file(`third-${tag}.csv`, `${header}\n${subject},${topic},Imported three ${tag},a,b,c,d,B,`);
    await expect(page.getByRole("button", { name: /^Import \d+ new/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByRole("row", { name: /New 1 Will be added/ })).toBeVisible();

    // history lists the first import; undo asks to confirm, then removes its questions
    await page.goto("/admin/imports");
    await search(page, "Search by file name", `first-${tag}`);
    const entry = page.getByRole("row").filter({ hasText: `first-${tag}.csv` });
    await expect(entry).toContainText("Active");
    await entry.getByRole("button", { name: `Undo import first-${tag}.csv` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Undo import" }).click();
    await expect(entry).toContainText("Undone");
    await expect(entry.getByRole("button", { name: /Undo import/ })).toHaveCount(0);

    await page.goto(`/admin/questions?q=${encodeURIComponent("Imported")}`);
    await expect(page.getByText(`Imported one ${tag}`)).toHaveCount(0);
  });

  test("creates a subject-wise custom template and rejects counts that do not add up", async ({ page }) => {
    // Earlier tests delete or undo their questions; templates need an active one.
    const row = await admin().from("topics").select("id").eq("name", topic).single();
    await seedQuestions(row.data?.id as string, 2);
    await logInAsAdmin(page);
    await page.goto("/admin/templates/new");
    await page.getByLabel("Name", { exact: true }).fill(`Template ${tag}`);
    await page.getByLabel("Total questions").fill("1");
    await page.getByRole("radio", { name: /Subject wise, custom/ }).click();
    await choose(page, "Subject", subject);
    await choose(page, "Topic 1", topic);
    await page.getByLabel("Questions for topic 1").fill("2");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("add up to 2, but total questions is 1")).toBeVisible();

    await page.getByLabel("Questions for topic 1").fill("1");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(/\/admin\/templates(\?|$)/, { timeout: 20_000 });
    await search(page, "Search templates", `Template ${tag}`);
    await expect(page.getByRole("link", { name: `Template ${tag}` })).toBeVisible();
    await expect(page.getByText("Subject, custom").first()).toBeVisible();
  });

  test("creates a topic-wise template", async ({ page }) => {
    await logInAsAdmin(page);
    await page.goto("/admin/templates/new");
    await page.getByLabel("Name", { exact: true }).fill(`Topic template ${tag}`);
    await page.getByLabel("Total questions").fill("1");
    await choose(page, "Topic", `${subject} / ${topic}`);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(/\/admin\/templates(\?|$)/, { timeout: 20_000 });
    await search(page, "Search templates", `Topic template ${tag}`);
    await expect(page.getByRole("link", { name: `Topic template ${tag}` })).toBeVisible();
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
