import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import "../integration/setup";
import { admin, createUser, deleteUser } from "../integration/helpers";

const PASSWORD = "test-password-123";

async function logIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test.describe("logged-out visitor", () => {
  test("is redirected from /dashboard to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("is redirected from /dashboard/attempts to /login", async ({ page }) => {
    await page.goto("/dashboard/attempts");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("is redirected from /admin to /login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("can open public pages", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("sign up and log in", () => {
  const createdEmails: string[] = [];

  test.afterAll(async () => {
    const svc = admin();
    const { data } = await svc.auth.admin.listUsers({ perPage: 200 });
    for (const u of data?.users ?? []) {
      if (u.email && createdEmails.includes(u.email)) await svc.auth.admin.deleteUser(u.id);
    }
  });

  test("a new visitor signs up, lands on the dashboard and logs out", async ({ page }) => {
    const email = `${randomUUID()}@test.local`;
    createdEmails.push(email);
    await page.goto("/signup");
    await page.getByLabel("আপনার নাম").fill("New Student");
    await page.getByLabel("ইমেইল").fill(email);
    await page.getByLabel("পাসওয়ার্ড").fill(PASSWORD);
    await page.getByRole("button", { name: "সাইন আপ করুন" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();


    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("login with a wrong password shows an error and stays on /login", async ({ page }) => {
    const user = await createUser("student");
    try {
      await logIn(page, user.email, "wrong-password-1");
      await expect(page.getByText("Invalid email or password.")).toBeVisible();
      await expect(page).toHaveURL(/\/login$/);
    } finally {
      await deleteUser(user.id);
    }
  });
});

test.describe("roles", () => {
  test("a student is sent from /admin to /dashboard", async ({ page }) => {
    const user = await createUser("student");
    try {
      await logIn(page, user.email);
      await expect(page).toHaveURL(/\/dashboard$/);
      await page.goto("/admin");
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(page.getByRole("heading", { name: "Overview" })).toHaveCount(0);
    } finally {
      await deleteUser(user.id);
    }
  });

  test("an admin logs in to /admin and sees the sidebar", async ({ page }) => {
    const user = await createUser("admin");
    try {
      await logIn(page, user.email);
      await expect(page).toHaveURL(/\/admin$/);
      await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Admin" })).toBeVisible();
    } finally {
      await deleteUser(user.id);
    }
  });
});
