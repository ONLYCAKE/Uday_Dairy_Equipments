import { test, expect } from "@playwright/test";

test.describe("Uday Dairy Equipments — End-to-End Functional Audit", () => {
  test("1. Public pages load with 200 and no horizontal overflow on mobile/tablet/desktop", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const routes = ["/", "/products", "/wholesale", "/service", "/about", "/contact", "/privacy"];
    const viewports = [
      { width: 320, height: 640 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of routes) {
        const res = await page.goto(route);
        expect(res?.status()).toBe(200);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.width}px`).toBe(false);
      }
    }
  });

  test("2. 404, sitemap.xml, and robots.txt work properly", async ({ request, page }) => {
    const notFoundRes = await page.goto("/this-page-does-not-exist");
    expect(notFoundRes?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /page not found/i })).toBeVisible();

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain("/products");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Disallow: /admin");
  });

  test("3. Unauthorized admin access is blocked (redirect & 401)", async ({ page, request }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    const apiRes = await request.get("/api/v1/admin/dashboard");
    expect(apiRes.status()).toBe(401);
  });

  test("4. Admin login, dashboard, products, enquiries, settings, and logout", async ({
    page,
  }) => {
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!email || !password, "TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set");

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Products & Drafts" }).click();
    await expect(page).toHaveURL(/\/admin\/products/);
    await expect(page.getByRole("heading", { name: /products & drafts/i })).toBeVisible();

    await page.getByRole("link", { name: "Enquiries & CRM" }).click();
    await expect(page).toHaveURL(/\/admin\/enquiries/);

    await page.getByRole("link", { name: "Business Settings" }).click();
    await expect(page).toHaveURL(/\/admin\/settings/);

    await page.getByRole("button", { name: /sign out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("5. Public enquiry validation, submission, and idempotency", async ({ request }) => {
    // Invalid submission (missing notice)
    const invalidRes = await request.post("/api/v1/enquiries", {
      data: {
        type: "GENERAL",
        name: "Test User",
        phone: "9974396581",
        requirement: "Test requirement",
        receiptNoticeAccepted: false,
      },
    });
    expect(invalidRes.status()).toBe(400);

    // Valid submission with idempotency key
    const key = `e2e-test-${Date.now()}`;
    const payload = {
      type: "GENERAL",
      name: "[TEST] Audit User",
      phone: "9974396581",
      district: "Ahmedabad",
      requirement: "[TEST] Automated E2E audit enquiry",
      idempotencyKey: key,
      receiptNoticeAccepted: true,
    };

    const res1 = await request.post("/api/v1/enquiries", { data: payload });
    expect(res1.status()).toBe(201);
    const json1 = await res1.json();
    expect(json1.data.reference).toMatch(/^UDE-/);

    // Duplicate retry with same key & same payload returns same reference
    const res2 = await request.post("/api/v1/enquiries", { data: payload });
    expect(res2.status()).toBe(201);
    const json2 = await res2.json();
    expect(json2.data.reference).toBe(json1.data.reference);

    // Same key with different payload returns 409 Conflict
    const res3 = await request.post("/api/v1/enquiries", {
      data: { ...payload, requirement: "[TEST] Different payload" },
    });
    expect(res3.status()).toBe(409);
  });
});
