import { test, expect } from "@playwright/test";

test.describe("Communication Centre Workflow", () => {
  test("Owner opens Communication Centre, logs interaction, views templates, and checks 401 guard", async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!email || !password, "TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set");

    const noteText = `E2E Comm Note ${String(Date.now()).slice(-5)}`;

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL("**/admin");

    await page.goto("/admin/communications");
    await expect(page.getByRole("heading", { name: "Communication Centre" })).toBeVisible();

    await page.getByPlaceholder(/write message or interaction notes/i).fill(noteText);
    await page.getByRole("button", { name: /log interaction/i }).click();
    await expect(page.getByText(noteText)).toBeVisible({ timeout: 10000 });
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/communication-centre.png",
    });

    await page.goto("/admin/communications/templates");
    await expect(page.getByRole("heading", { name: /message templates/i })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/communication-templates.png",
    });

    const unauthCtx = await page.context().browser()!.newContext({ storageState: { cookies: [], origins: [] } });
    const unauth = await unauthCtx.request.get("/api/v1/admin/communications");
    expect(unauth.status()).toBe(401);
    await unauthCtx.close();
  });
});
