import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const ici = (chemin) => fileURLToPath(new URL(chemin, import.meta.url));

/* La nouvelle application : racine dans app/, design system importé tel quel (@ds),
   build dans dist/ (servi par le serveur Fastify). En développement, /api passe au serveur. */
export default defineConfig({
  root: ici("."),
  plugins: [react()],
  resolve: { alias: { "@ds": ici("../design-system") } },
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: [ici(".."), ici("../design-system")] },
    proxy: { "/api": { target: "http://localhost:3000", changeOrigin: false } },
  },
  build: { outDir: ici("../dist"), emptyOutDir: true },
});
