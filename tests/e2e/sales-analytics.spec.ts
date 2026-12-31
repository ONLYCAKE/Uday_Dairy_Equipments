import { test, expect } from "@playwright/test";

test.describe("Sales Register & Analytics Workflow", () => {
  test("Owner views Sales Register, Analytics, and checks 401 guard", async ({
    page,
    request,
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

    await page.goto("/admin/sales");
    await expect(page.getByRole("heading", { name: "Sales Register" })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/sales-register.png",
    });

    await page.goto("/admin/analytics");
    await expect(page.getByRole("heading", { name: "Business Analytics" })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/business-analytics.png",
    });

    const unauth = await request.get("/api/v1/admin/sales");
    expect(unauth.status()).toBe(401);
  });
});
