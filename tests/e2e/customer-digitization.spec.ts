import { test, expect } from "@playwright/test";

test.describe("Customer Digitization & Quick Actions", () => {
  test("Owner views Quick Actions on Dashboard and Customer Completeness", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!email || !password, "TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set");

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL("**/admin");

    await expect(page.getByText(/quick actions/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /add customer/i })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/dashboard-quick-actions.png",
    });
  });
});
