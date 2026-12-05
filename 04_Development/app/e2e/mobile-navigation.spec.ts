import { expect, test } from "@playwright/test";
import { useTestAccount } from "./fixtures/account";

test("mobile navigation stays pinned and account actions live in Settings", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await useTestAccount(page);
  await page.goto("./?prototype");
  await expect(page.getByRole("heading", { name: "Your fridge" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to account" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
  const navigation = page.getByRole("navigation", { name: "Primary navigation", exact: true });
  for (const offset of [180, 60]) {
    await page.evaluate(y => window.scrollTo(0, y), offset);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(offset);
    await expect(navigation).toBeInViewport({ ratio: 1 });
    const rect = await navigation.boundingBox();
    expect(rect!.y + rect!.height).toBeCloseTo(600, 0);
  }
  await navigation.getByRole("button", { name: "Settings" }).click();
  const account = page.getByRole("region", { name: "Account", exact: true });
  await expect(account.getByRole("button", { name: "Save to account" })).toBeDisabled();
  await account.getByRole("button", { name: "Refresh from account" }).click();
  await expect(page.getByRole("heading", { name: "Your fridge" })).toBeVisible();
  await navigation.getByRole("button", { name: "Settings" }).click();
  await page.route("**/auth/v1/logout*", route => route.fulfill({ status: 204 }));
  await account.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in to My Fridge" })).toBeVisible();
});
