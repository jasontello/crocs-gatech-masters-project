import { useState } from "react";
import App from "../../App";
import { mainFridgeId } from "../../services/fridges";
import { createDemoItems } from "../../services/prototypeData";
import "./account.css";

// Start fresh on every visit, even on devices with a signed-in account.
export default function GuestApp() {
  const [sample] = useState(() => ({
    items: createDemoItems(),
    fridgeState: {
      fridges: [{ id: mainFridgeId, name: "Guest fridge" }],
      selectedId: mainFridgeId,
    },
  }));

  return (
    <App
      skipIntro
      guest
      initialData={sample}
      accountSettings={
        <section className="account-settings" aria-labelledby="guest-title">
          <h2 id="guest-title">Guest mode</h2>
          <p>Explore with sample groceries. Your changes reset when you reload or leave the demo.</p>
          <a className="guest-link" href="?prototype">Exit guest mode</a>
        </section>
      }
    />
  );
}
