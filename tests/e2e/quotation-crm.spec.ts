import { test, expect } from "@playwright/test";

test.describe("Quotation Management & PDF Workflow", () => {
  test("Owner creates draft, edits, approves, downloads PDF, and creates revision", async ({
    page,
    request,
  }) => {
    test.setTimeout(90000);
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!email || !password, "TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set");

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL("**/admin");

    // 1. Create Draft Quotation
    await page.goto("/admin/quotations/new");
    await expect(page.getByRole("heading", { name: /new quotation/i })).toBeVisible();

    await page.locator("select").nth(1).selectOption("CGST_SGST");
    await page.locator('input[type="number"]').nth(1).fill("15000");

    await page.getByRole("button", { name: /save draft quotation/i }).click();
    await page.waitForURL(/\/admin\/quotations\/(?!new)[^/]+$/);

    const detailUrl = page.url();
    const quotationId = detailUrl.split("/").pop()!;
    await expect(page.getByText(/DRAFT/)).toBeVisible();

    // 2. Edit Draft Quotation
    await page.getByRole("link", { name: /edit draft/i }).click();
    await page.waitForURL(`**/admin/quotations/${quotationId}/edit`);
    await expect(page.getByRole("heading", { name: /edit draft quotation/i })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/quotation-edit.png",
    });

    await page.locator('input[type="number"]').nth(1).fill("16000");
    await page.getByRole("button", { name: /save draft quotation/i }).click();
    await page.waitForURL(`**/admin/quotations/${quotationId}`);

    // 3. Approve as OWNER
    await page.getByRole("button", { name: /approve quotation/i }).click();
    await expect(page.getByRole("heading", { name: /APPROVED/ })).toBeVisible({ timeout: 10000 });
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/quotation-detail.png",
    });

    // Confirm approved quotation cannot be edited directly
    await page.goto(`/admin/quotations/${quotationId}/edit`);
    await expect(page).toHaveURL(new RegExp(`/admin/quotations/${quotationId}$`));

    // 4. Download & verify PDF
    const pdfRes = await page.request.get(`/api/v1/admin/quotations/${quotationId}/pdf`);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");

    // 5. Create Revision & check History
    await page.getByRole("button", { name: /revise/i }).click();
    await page.waitForURL(/\/admin\/quotations\/.+/);
    await expect(page.getByText(/Rev 2/)).toBeVisible({ timeout: 10000 });

    await page.getByRole("link", { name: /revision history/i }).click();
    await expect(page.getByRole("heading", { name: /revision history/i })).toBeVisible();
    await expect(page.getByText("R02")).toBeVisible();
    await expect(page.getByText("R01")).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/quotation-history.png",
    });

    // 6. Unauthenticated PDF request is rejected
    const unauthPdf = await request.get(`/api/v1/admin/quotations/${quotationId}/pdf`);
    expect(unauthPdf.status()).toBe(401);
  });
});
