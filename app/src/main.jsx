/* L'application refondue : le design system tel quel, la police servie par l'application,
   le foyer (état, flux) et les adresses. */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@ds/styles/cambuse.css";
import "./mise-en-page.css";
import { FoyerProvider } from "./etat/FoyerProvider.jsx";
import { App } from "./App.jsx";

createRoot(document.getElementById("racine")).render(
  <StrictMode>
    <FoyerProvider>
      <App />
    </FoyerProvider>
  </StrictMode>,
);
