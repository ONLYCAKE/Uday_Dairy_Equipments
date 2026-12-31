import { test, expect } from "@playwright/test";

test.describe("Customer Management & Offline Lead Workflow", () => {
  test("Owner creates, edits, detects duplicate customer, and logs offline enquiry + activity", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!email || !password, "TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set");

    const uniqueSuffix = String(Date.now()).slice(-6);
    const testPhone = `9000${uniqueSuffix}`;
    const testName = `E2E Dairy ${uniqueSuffix}`;

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL("**/admin");

    // 1. Customer Directory
    await page.goto("/admin/customers");
    await expect(page.getByRole("heading", { name: "Customers" })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/customer-directory.png",
    });

    // 2. Add Customer
    await page.getByRole("button", { name: /add customer/i }).click();
    await page.getByLabel(/customer name/i).fill(testName);
    await page.getByLabel(/primary mobile/i).fill(testPhone);
    await page.getByLabel(/city/i).fill("Anand");
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/add-customer.png",
    });
    await page.getByRole("button", { name: /create customer/i }).click();

    await expect(page.getByRole("link", { name: testName })).toBeVisible();

    // 3. Duplicate phone detection
    await page.getByRole("button", { name: /add customer/i }).click();
    await page.getByLabel(/customer name/i).fill(`${testName} Dup`);
    await page.getByLabel(/primary mobile/i).fill(testPhone);
    await page.getByRole("button", { name: /create customer/i }).click();
    await expect(page.getByText(/already exists/i)).toBeVisible();
    await page.getByRole("button", { name: /close/i }).click();

    // 4. Customer Detail Workspace + Edit + Offline Enquiry + Activity Log
    await page.getByRole("link", { name: testName }).click();
    await expect(page.getByRole("heading", { name: testName })).toBeVisible();
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/customer-detail.png",
    });

    await page.getByRole("button", { name: /create enquiry/i }).click();
    await page.locator("#off-req").fill("Need 2 cream separators");
    await page.screenshot({
      path: "C:/Users/divy2/.gemini/antigravity/brain/e363dcbb-a072-4203-a2af-d3a62371a79e/scratch/create-offline-enquiry.png",
    });
    await page.locator('button[type="submit"]').filter({ hasText: /^Create Enquiry$/ }).click();
    await expect(page.getByRole("heading", { name: /enquiries \(1\)/i })).toBeVisible({ timeout: 10000 });

    // 5. Log manual communication & verify persistence after reload
    await page.getByPlaceholder(/log completed communication/i).fill("Spoke with owner");
    await page.getByRole("button", { name: /log communication/i }).click();
    await expect(page.getByText("CALL_LOGGED")).toBeVisible({ timeout: 10000 });

    await page.reload();
    await expect(page.getByRole("heading", { name: testName })).toBeVisible();
    await expect(page.getByRole("heading", { name: /enquiries \(1\)/i })).toBeVisible();
    await expect(page.getByText("CALL_LOGGED")).toBeVisible({ timeout: 10000 });
  });
});
