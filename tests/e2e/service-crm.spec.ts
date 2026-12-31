import { test, expect } from "@playwright/test";

test.describe("After-Sales Service & Equipment Workflow", () => {
  test("Owner views Service Requests dashboard and checks 401 guard", async ({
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

    await page.goto("/admin/service-requests");
    await expect(page.getByRole("heading", { name: "Service Requests" })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/service-requests.png",
    });

    const unauthCtx = await page.context().browser()!.newContext({ storageState: { cookies: [], origins: [] } });
    const unauth = await unauthCtx.request.get("/api/v1/admin/service-requests");
    expect(unauth.status()).toBe(401);
    await unauthCtx.close();
  });
});
