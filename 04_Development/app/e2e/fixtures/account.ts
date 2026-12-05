import type { Page } from "@playwright/test";
import { createDemoItems } from "../../src/services/prototypeData";

export async function useTestAccount(page: Page, empty = false) {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const key = "sb-tvviwewkfmynbaydiazr-auth-token";
  const session = {
    user: { id: "fixture-user", email: "fridge@example.test" },
    access_token: "test-access-token",
    refresh_token: "test-refresh-token",
    expires_at: expiresAt,
  };
  await page.addInitScript(
    ({ key, session }) => {
      localStorage.setItem(key, JSON.stringify(session));
    },
    { key, session },
  );
  let row = {
    fridge_state: {
      fridges: [{ id: "main-fridge", name: "Main fridge" }],
      selectedId: "main-fridge",
    },
    items: empty
      ? []
      : createDemoItems().map((item) => ({ ...item, fridgeId: "main-fridge" })),
    revision: empty ? 0 : 1,
  };
  await page.route("**/rest/v1/inventory_snapshots?**", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: row.revision ? [row] : [] });
    } else {
      row = route.request().postDataJSON();
      await route.fulfill({ json: { revision: row.revision } });
    }
  });
}
