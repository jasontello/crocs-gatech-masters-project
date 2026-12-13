import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Prototype } from "./features/account/Prototype";
import { LandingPage } from "./features/landing/LandingPage";
import "./styles/global.css";

const params = new URLSearchParams(window.location.search);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {params.has("prototype") ? (
      <Prototype guest={params.has("guest")} />
    ) : (
      <LandingPage />
    )}
  </StrictMode>,
);
