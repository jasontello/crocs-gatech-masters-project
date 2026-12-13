import { lazy, Suspense } from "react";

// A direct guest visit never initializes the Supabase client.
const GuestApp = lazy(() => import("./GuestApp"));
const AccountApp = lazy(() => import("./AccountApp"));

export function Prototype({ guest }: { guest: boolean }) {
  return (
    <Suspense fallback={<p>Loading prototype…</p>}>
      {guest ? <GuestApp /> : <AccountApp />}
    </Suspense>
  );
}
