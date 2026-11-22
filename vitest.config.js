import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

/* Les tests vivent à côté du code (*.test.js, *.test.jsx). Ceux qui ont besoin
   d'un DOM le déclarent en tête : // @vitest-environment happy-dom */
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@ds": fileURLToPath(new URL("./design-system", import.meta.url)) } },
  test: {
    include: ["regles/**/*.test.js", "serveur/**/*.test.js", "app/src/**/*.test.{js,jsx}"],
    environment: "node",
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});
