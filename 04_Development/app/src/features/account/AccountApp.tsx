import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import App from "../../App";
import {
  emptySnapshot,
  loadCloudInventory,
  parseSnapshot,
  saveCloudInventory,
  supabase,
  type InventorySnapshot,
} from "../../services/cloudInventory";
import {
  inventoryStorageKey,
  localInventoryRepository,
} from "../../services/inventoryRepository";
import { loadFridges, mainFridgeId } from "../../services/fridges";
import "./account.css";

function GuestLink() {
  return (
    <div className="guest-option">
      <a className="guest-link" href="?prototype&guest">Try as guest</a>
      <p>Sample groceries. Changes reset on reload.</p>
    </div>
  );
}

function AccountInventory({ user }: { user: User }) {
  const [loaded, setLoaded] = useState<{
    snapshot: InventorySnapshot;
    revision: number;
    version: number;
  }>();
  const [draft, setDraft] = useState<InventorySnapshot>(emptySnapshot);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Loading your account inventory…");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const dirty =
    !!loaded && JSON.stringify(draft) !== JSON.stringify(loaded.snapshot);
  useEffect(() => {
    let active = true;
    loadCloudInventory(user.id)
      .then((result) => {
        if (!active) return;
        setLoaded({ ...result, version: retry });
        setDraft(result.snapshot);
        setMessage("Account inventory loaded.");
        setError("");
      })
      .catch((e: Error) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [user.id, retry]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const changed = useCallback((next: InventorySnapshot) => setDraft(next), []);
  async function save() {
    if (!loaded || busy) return;
    setBusy(true);
    setError("");
    try {
      const revision = await saveCloudInventory(
        user.id,
        draft,
        loaded.revision,
      );
      setLoaded({ ...loaded, snapshot: draft, revision });
      setMessage(
        "Saved to your account. Refresh on your other device to load these changes.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function refresh() {
    if (
      dirty &&
      !window.confirm(
        "Discard unsaved changes and load the inventory saved in your account?",
      )
    )
      return;
    setImportSnapshot(undefined);
    setLoaded(undefined);
    setError("");
    setMessage("Loading your account inventory…");
    setRetry((n) => n + 1);
  }
  async function signOut() {
    if (
      dirty &&
      !window.confirm("Sign out and discard unsaved account changes?")
    )
      return;
    const { error: signOutError } = await supabase.auth.signOut({
      scope: "local",
    });
    if (signOutError) setError("Unable to sign out. Please try again.");
  }
  function importLocal() {
    try {
      if (!localStorage.getItem(inventoryStorageKey))
        throw new Error("No saved browser inventory is available to import.");
      const items = localInventoryRepository
        .load()
        .map((item) => ({ ...item, fridgeId: item.fridgeId || mainFridgeId }));
      const snapshot = parseSnapshot(items, loadFridges(items));
      if (
        !window.confirm(
          `Import ${items.length} browser items into your empty account inventory? This may include sample groceries. Review them before saving.`,
        )
      )
        return;
      setDraft(snapshot);
      setLoaded(
        (current) => current && { ...current, version: current.version + 1 },
      );
      setImportSnapshot(snapshot);
      setMessage(
        "Browser items imported for review. Select Save to account to upload them.",
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const [importSnapshot, setImportSnapshot] = useState<InventorySnapshot>();
  if (!loaded) {
    return (
      <main className="auth-screen">
        <div className="auth-panel account-settings">
          <h1>Your fridge</h1>
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button className="primary-button" type="button" onClick={refresh}>Try again</button>
              <button className="account-sign-out" type="button" onClick={signOut}>Sign out</button>
            </>
          ) : <p role="status">{message}</p>}
          <GuestLink />
        </div>
      </main>
    );
  }

  const accountSettings = (
    <section className="account-settings" aria-labelledby="account-title">
      <h2 id="account-title">Account</h2>
      <p>{user.email}</p>
      <p role="status">{dirty ? "Unsaved changes" : message}</p>
      {error && <p role="alert">{error}</p>}
      <button
        className="primary-button"
        type="button"
        onClick={save}
        disabled={busy || (!dirty && loaded.revision > 0)}
      >
        {busy ? "Saving…" : "Save to account"}
      </button>
      <button type="button" onClick={refresh}>Refresh from account</button>
      {!loaded.snapshot.items.length && loaded.revision === 0 && !dirty && (
        <button type="button" onClick={importLocal}>Import browser inventory</button>
      )}
      <button className="account-sign-out" type="button" onClick={signOut}>Sign out</button>
    </section>
  );
  return (
    <fieldset className="account-app" disabled={busy}>
      <App
        key={loaded.version}
        skipIntro
        accountSettings={accountSettings}
        initialData={importSnapshot ?? loaded.snapshot}
        onInventoryChange={changed}
      />
    </fieldset>
  );
}

export default function AccountApp() {
  const [user, setUser] = useState<User | null>();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      setUser(null);
      setMessage(
        "Account check timed out. Check your connection and sign in again.",
      );
    }, 4000);
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      window.clearTimeout(timeout);
      setUser(session?.user ?? null);
    });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);
  async function authenticate(create: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const result = create
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}?prototype&skipIntro`,
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) setMessage(result.error.message);
      else {
        setPassword("");
        setMessage(
          create && !result.data.session
            ? "Check your email to confirm your account, then sign in here. If email delivery fails, contact the project owner."
            : "Signed in.",
        );
      }
    } catch {
      setMessage("Unable to connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  if (user) return <AccountInventory key={user.id} user={user} />;
  return (
    <main className="auth-screen">
      <div className="auth-panel">
        <img
          src={`${import.meta.env.BASE_URL}icons/fridge.svg`}
          width="62"
          height="62"
          alt=""
        />
        <h1>{creating ? "Create your account" : "Sign in to My Fridge"}</h1>
        {user === undefined ? (
          <p role="status">Checking account…</p>
        ) : (
          <form
            className="account-form"
            onSubmit={(event) => {
              event.preventDefault();
              void authenticate(creating);
            }}
          >
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={creating ? 8 : undefined}
                autoComplete={creating ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {message && <p role="status">{message}</p>}
            <button className="primary-button" disabled={busy}>
              {busy ? "Please wait…" : creating ? "Create account" : "Sign in"}
            </button>
            <button
              className="text-button"
              disabled={busy}
              type="button"
              onClick={() => {
                setCreating(!creating);
                setPassword("");
                setMessage("");
              }}
            >
              {creating ? "Already registered? Sign in" : "Create an account"}
            </button>
          </form>
        )}
        <GuestLink />
      </div>
    </main>
  );
}
