import { test, expect } from "@playwright/test";

test.describe("Follow-up Management Workflow", () => {
  test("Owner creates follow-up, verifies Today tab, Calendar view, reload persistence, and 401 guard", async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!email || !password, "TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set");

    const taskTitle = `E2E Follow-up ${String(Date.now()).slice(-5)}`;

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL("**/admin");

    // 1. Follow-up Dashboard
    await page.goto("/admin/follow-ups");
    await expect(page.getByRole("heading", { name: "Follow-up Tasks" })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/followups-dashboard.png",
    });

    // 2. Add Follow-up
    await page.getByRole("button", { name: /add follow-up/i }).click();
    await page.getByLabel(/follow-up reason/i).fill(taskTitle);
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/followups-form.png",
    });
    await page.locator('button[type="submit"]').filter({ hasText: /^Schedule Follow-up$/ }).click();

    await expect(page.getByText(taskTitle)).toBeVisible({ timeout: 10000 });

    // 3. Calendar view
    await page.getByRole("button", { name: /calendar/i }).click();
    await expect(page.getByText(taskTitle)).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/followups-calendar.png",
    });

    // 4. Reload persistence
    await page.reload();
    await expect(page.getByText(taskTitle)).toBeVisible({ timeout: 10000 });

    // 5. Unauthenticated API access rejected
    const unauth = await request.get("/api/v1/admin/follow-ups");
    expect(unauth.status()).toBe(401);
  });
});
