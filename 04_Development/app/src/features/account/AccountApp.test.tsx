import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import AccountApp from "./AccountApp";
import {
  loadCloudInventory,
  saveCloudInventory,
} from "../../services/cloudInventory";
import { inventoryStorageKey } from "../../services/inventoryRepository";
const state = vi.hoisted(() => ({
  delaySession: false,
  user: { id: "account-a", email: "test@example.test" },
}));
vi.mock("../../services/cloudInventory", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../services/cloudInventory")>();
  return {
    ...actual,
    loadCloudInventory: vi.fn(),
    saveCloudInventory: vi.fn(),
    supabase: {
      auth: {
        onAuthStateChange: (
          callback: (event: string, session: unknown) => void,
        ) => {
          if (!state.delaySession) callback("INITIAL_SESSION", { user: state.user });
          return { data: { subscription: { unsubscribe: vi.fn() } } };
        },
      },
    },
  };
});
const snapshot = {
  items: [],
  fridgeState: {
    fridges: [{ id: "main-fridge", name: "Main fridge" }],
    selectedId: "main-fridge",
  },
};
beforeEach(() => {
  state.delaySession = false;
  vi.clearAllMocks();
  localStorage.clear();
  vi.mocked(loadCloudInventory).mockResolvedValue({ snapshot, revision: 0 });
  vi.mocked(saveCloudInventory).mockResolvedValue(1);
});
it("loads an empty account without copying sample groceries or replacing browser data", async () => {
  localStorage.setItem(inventoryStorageKey, '[{"id":"local-only"}]');
  render(<AccountApp />);
  expect(screen.queryByRole("button", { name: "Save to account" })).toBeNull();
  await userEvent.click(await screen.findByRole("button", { name: "Settings" }));
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Save to account" }),
    ).toBeEnabled(),
  );
  expect(localStorage.getItem(inventoryStorageKey)).toBe(
    '[{"id":"local-only"}]',
  );
  expect(saveCloudInventory).not.toHaveBeenCalled();
  await userEvent.click(
    screen.getByRole("button", { name: "Save to account" }),
  );
  expect(saveCloudInventory).toHaveBeenCalledWith("account-a", snapshot, 0);
  await screen.findByText(/Saved to your account/);
});
it("fails closed if account loading fails and allows retry", async () => {
  vi.mocked(loadCloudInventory).mockRejectedValueOnce(
    new Error("Network unavailable"),
  );
  render(<AccountApp />);
  await screen.findByRole("alert");
  expect(
    screen.queryByRole("button", { name: "Save to account" }),
  ).toBeNull();
  expect(
    screen.queryByRole("heading", { name: "My Fridge" }),
  ).not.toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Try again" }),
  );
  expect(await screen.findByRole("button", { name: "Settings" })).toBeEnabled();
});
it("preserves the draft and reports a save failure", async () => {
  vi.mocked(saveCloudInventory).mockRejectedValue(
    new Error("Another session saved changes."),
  );
  render(<AccountApp />);
  await userEvent.click(await screen.findByRole("button", { name: "Settings" }));
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Save to account" }),
    ).toBeEnabled(),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Save to account" }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("Another session");
  expect(screen.getByRole("button", { name: "Save to account" })).toBeEnabled();
});

it("keeps guest access available while waiting for a delayed account check", async () => {
  state.delaySession = true;
  vi.useFakeTimers();
  try {
    render(<AccountApp />);
    expect(screen.getByText("Checking account…")).toBeVisible();
    expect(screen.getByRole("link", { name: "Try as guest" })).toHaveAttribute("href", "?prototype&guest");
    await act(() => vi.advanceTimersByTimeAsync(4000));
    expect(screen.queryByRole("heading", { name: "Your fridge" })).toBeNull();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeVisible();
    expect(loadCloudInventory).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }
});
