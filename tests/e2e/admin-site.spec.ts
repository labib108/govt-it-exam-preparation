import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import "../integration/setup";
import { admin, createUser, deleteUser, type TestUser } from "../integration/helpers";

const tag = randomUUID().slice(0, 8);
let boss: TestUser;
let student: TestUser;

async function logIn(page: Page, user: TestUser, home: RegExp) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill("test-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(home);
}

test.beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
});
test.afterAll(async () => {
  await admin().from("notices").delete().like("slug", `%-${tag}`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});

test("an admin publishes a notice, visitors see it, then it is unpublished", async ({ page, browser }) => {
  await logIn(page, boss, /\/admin$/);
  await page.goto("/admin/notices/new");
  await page.getByLabel("Title").fill(`Hello ${tag}`);
  await page.getByLabel(/Web address/).fill(`hello-${tag}`);
  await page.getByLabel("Body").fill("First paragraph.");
  await page.getByRole("checkbox", { name: /Published/ }).check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/notices(\?saved=1)?$/);
  await expect(page.getByRole("link", { name: `Hello ${tag}` })).toBeVisible();

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(`/notices/hello-${tag}`);
  await expect(visitor.getByRole("heading", { name: `Hello ${tag}` })).toBeVisible();
  await expect(visitor.getByText("First paragraph.")).toBeVisible();

  await page.getByRole("link", { name: new RegExp(`Hello ${tag}`) }).click();
  await expect(page.getByRole("heading", { name: "Edit notice" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Published/ })).toBeChecked();
  await page.getByRole("checkbox", { name: /Published/ }).uncheck();
  await expect(page.getByRole("checkbox", { name: /Published/ })).not.toBeChecked();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/notices(\?saved=1)?$/);
  const row = (await admin().from("notices").select("is_published").eq("slug", `hello-${tag}`).single()).data!;
  expect(row.is_published).toBe(false);
  await visitor.goto(`/notices/hello-${tag}`);
  await expect(visitor.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await visitor.close();
});

test("an admin sees the users list and the subscription placeholder", async ({ page }) => {
  await logIn(page, boss, /\/admin$/);
  await page.goto("/admin/users");
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await expect(page.getByRole("table")).toContainText("student");
  await page.goto("/admin/subscription");
  await expect(page.getByText("Payments are not set up yet")).toBeVisible();
});

test("a student cannot open the new admin pages", async ({ page }) => {
  await logIn(page, student, /\/dashboard$/);
  for (const path of ["/admin/users", "/admin/notices", "/admin/notices/new", "/admin/subscription"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/dashboard$/);
  }
});
