import { expect, test } from "@playwright/test";
import { useTestAccount } from "./fixtures/account";

test("mobile navigation stays pinned and account actions live in Settings", async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await useTestAccount(page);
  await page.goto("./?prototype");
  await expect(page.getByRole("heading", { name: "Your fridge" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to account" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
  const navigation = page.getByRole("navigation", { name: "Primary navigation", exact: true });
  const checkTabBar = async () => {
    await expect(navigation).toBeInViewport({ ratio: 1 });
    const geometry = await navigation.evaluate(nav => {
      const rect = nav.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return {
        offset: Math.abs(rect.bottom - window.visualViewport!.height),
        tappable: nav.contains(hit),
        pageScroll: window.scrollY,
      };
    });
    expect(geometry.offset).toBeLessThan(1);
    expect(geometry.tappable).toBe(true);
    expect(geometry.pageScroll).toBe(0);
  };
  await checkTabBar();
  // A shorter visible viewport makes the sample fridge scroll even with few items.
  await page.setViewportSize({ width: 440, height: 600 });
  const content = page.locator(".prototype-content");
  const touch = await page.context().newCDPSession(page);
  for (const [start, end] of [[400, 160], [160, 400]]) {
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchStart", touchPoints: [{ x: 180, y: start }],
    });
    for (let step = 1; step <= 8; step++) {
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: 180, y: start + (end - start) * step / 8 }],
      });
    }
    await checkTabBar();
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const scrollTop = () => content.evaluate(el => el.scrollTop);
    if (start > end) await expect.poll(scrollTop).toBeGreaterThan(100);
    else await expect.poll(scrollTop).toBeLessThan(100);
    await checkTabBar();
  }
  await touch.detach();
  await page.setViewportSize({ width: 440, height: 956 });
  await checkTabBar();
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
