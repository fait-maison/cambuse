#!/usr/bin/env node
/* npm run dev : Vite (app/, http://localhost:5173) et le serveur (http://localhost:3000)
   ensemble, chacun avec son préfixe. CAMBUSE_DEV_USER vaut « alex » par défaut. */
import { spawn } from "node:child_process";

const env = { ...process.env, CAMBUSE_DEV_USER: process.env.CAMBUSE_DEV_USER ?? "alex" };
const enfants = [
  ["serveur", ["run", "dev:serveur"]],
  ["app", ["run", "dev:app"]],
].map(([nom, args]) => {
  const p = spawn("npm", args, { env, stdio: ["inherit", "pipe", "pipe"] });
  const prefixe = (flux) => (bloc) => flux.write(String(bloc).replace(/^(?=.)/gm, `[${nom}] `));
  p.stdout.on("data", prefixe(process.stdout));
  p.stderr.on("data", prefixe(process.stderr));
  p.on("exit", (code) => { if (code) { console.error(`[${nom}] arrêté (${code})`); arreter(code); } });
  return p;
});
function arreter(code = 0) { for (const p of enfants) p.kill(); process.exit(code); }
process.on("SIGINT", () => arreter());
process.on("SIGTERM", () => arreter());
