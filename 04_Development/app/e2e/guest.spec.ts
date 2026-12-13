import { expect, test } from "@playwright/test";
import { useTestAccount } from "./fixtures/account";

test("a visitor can try the sample fridge from sign-in and exit", async ({ page }) => {
  await page.goto("?prototype");
  await page.getByRole("link", { name: "Try as guest" }).click();
  await expect(page.getByLabel("Current fridge")).toHaveValue("main-fridge");
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { name: "Guest mode" })).toBeVisible();
  await expect(page.getByText("Save to account")).toHaveCount(0);
  await page.getByRole("link", { name: "Exit guest mode" }).click();
  await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
});

for (const width of [390, 1440]) {
  test(`guest demo isolates signed-in and local data at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await useTestAccount(page, true);
    await page.goto("./");
    await page.evaluate(() => {
      localStorage.setItem("crocs-refrigerator-inventory-v01", '[{"name":"Private apples"}]');
      localStorage.setItem("crocs-camera-permission", "denied");
    });
    const requests: string[] = [];
    page.on("request", request => {
      if (new URL(request.url()).hostname.endsWith(".supabase.co")) requests.push(request.method());
    });
    await page.getByRole("link", { name: "Try as guest" }).click();
    await expect(page.getByLabel("Current fridge").locator("option:checked")).toHaveText("Guest fridge");
    await expect(page.getByText("Whole Milk", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Private apples")).toHaveCount(0);
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    await page.getByRole("main").getByRole("button", { name: "Scan groceries" }).click();
    await button("Enter an item manually").click();
    await page.getByLabel("Item name *").fill("Guest carrots");
    await page.getByLabel("Quantity", { exact: true }).fill("2");
    await button("Add to batch").click();
    await button("Finish").click();
    await button("Confirm item").click();
    await button("Add 1 grocery to my fridge").click();
    await button("View my fridge").click();
    await expect(page.getByRole("button", { name: /Guest carrots/ })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Current fridge")).toBeVisible();
    await button("My Fridge").click();
    await expect(page.getByRole("button", { name: /Whole Milk/ })).toBeVisible();
    await expect(page.getByText(/Guest carrots/)).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("crocs-refrigerator-inventory-v01")))
      .toBe('[{"name":"Private apples"}]');
    expect(requests).toEqual([]);
  });
}
