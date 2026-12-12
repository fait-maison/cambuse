#!/usr/bin/env node
/* ==========================================================================
   npm run authelia:preparer : prépare la pile locale qui reproduit le NAS
   (Traefik → Authelia → l'image de l'application), dans authelia/local/
   (hors du dépôt). Deux modes :

   - local : un Authelia local, avec votre identifiant Authelia et un mot de
     passe choisi ici (haché par Authelia lui-même). https://cambuse.localhost
   - nas : l'Authelia du NAS. L'application tourne sur votre poste sous un nom
     de votre domaine (ajouté à /etc/hosts) ; l'Authelia du NAS doit accepter
     ce nom dans ses règles d'accès et son domaine de cookie.

   Les réponses peuvent venir de l'environnement (CAMBUSE_MODE, CAMBUSE_IDENTIFIANT,
   CAMBUSE_PRENOM, CAMBUSE_MOT_DE_PASSE, CAMBUSE_AUTHELIA_URL, CAMBUSE_HOTE).
   ========================================================================== */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout, env } from "node:process";

const DOSSIER = new URL("../authelia/local/", import.meta.url);
const chemin = (f) => new URL(f, DOSSIER);
const ecrire = (f, texte, mode = 0o644) => writeFileSync(chemin(f), texte, { mode });

const rl = createInterface({ input: stdin, output: stdout });
async function demander(question, { defaut, cle, masque = false } = {}) {
  if (cle && env[cle]) return env[cle];
  if (!masque) {
    const r = (await rl.question(`${question}${defaut ? ` [${defaut}]` : ""} : `)).trim();
    return r || defaut || "";
  }
  /* Un mot de passe : la saisie n'est pas affichée */
  stdout.write(`${question} : `);
  const ecrireAvant = rl._writeToOutput;
  rl._writeToOutput = () => {};
  const r = await rl.question("");
  rl._writeToOutput = ecrireAvant;
  stdout.write("\n");
  return r;
}

const yaml = (s) => JSON.stringify(String(s)); /* une chaîne YAML sûre (JSON est du YAML) */

console.log("Pile locale Traefik + Authelia + Cambuse (fichiers dans authelia/local/, hors du dépôt).\n");
const mode = (await demander("Mode : « local » (Authelia sur ce poste) ou « nas » (l'Authelia du NAS)", { defaut: "local", cle: "CAMBUSE_MODE" })).toLowerCase();
if (!["local", "nas"].includes(mode)) { console.error("Mode inconnu."); process.exit(1); }
const identifiant = await demander("Votre identifiant Authelia (Remote-User)", { cle: "CAMBUSE_IDENTIFIANT" });
if (!/^\S+$/.test(identifiant)) { console.error("Identifiant vide ou avec des espaces."); process.exit(1); }
const prenom = await demander("Votre prénom, affiché dans Foyer", { defaut: identifiant, cle: "CAMBUSE_PRENOM" });

mkdirSync(chemin("secrets/"), { recursive: true });

let hote, authelia, deconnexion;
if (mode === "local") {
  hote = "cambuse.localhost";
  authelia = "https://auth.cambuse.localhost";
  const mdp = await demander("Mot de passe pour cet Authelia local (au moins 8 caractères)", { cle: "CAMBUSE_MOT_DE_PASSE", masque: true });
  if (mdp.length < 8) { console.error("Mot de passe trop court."); process.exit(1); }
  console.log("Hachage du mot de passe par Authelia (docker)…");
  const sortie = execFileSync("docker", ["run", "--rm", "authelia/authelia:4.39", "authelia", "crypto", "hash", "generate", "argon2", "--password", mdp], { encoding: "utf8" });
  const empreinte = sortie.match(/\$argon2id\$\S+/)?.[0];
  if (!empreinte) { console.error(`Hachage impossible :\n${sortie}`); process.exit(1); }

  ecrire("users_database.yml", `# Les comptes de l'Authelia local (npm run authelia:preparer).
# Pour garder le mot de passe du NAS : copier ici l'empreinte de votre entrée de son users_database.yml.
users:
  ${identifiant}:
    disabled: false
    displayname: ${yaml(prenom)}
    password: ${yaml(empreinte)}
    email: ${yaml(`${identifiant}@cambuse.localhost`)}
    groups: []
`, 0o600);
  for (const s of ["jwt", "session", "stockage"]) if (!existsSync(chemin(`secrets/${s}`))) ecrire(`secrets/${s}`, randomBytes(48).toString("hex"), 0o600);
  ecrire("configuration.yml", `# Authelia local (npm run authelia:preparer) : le même rôle que celui du NAS.
theme: auto
server:
  address: tcp://:9091/
log:
  level: info
authentication_backend:
  file:
    path: /config/users_database.yml
access_control:
  default_policy: deny
  rules:
    - domain: ${hote}
      policy: one_factor
session:
  cookies:
    - name: authelia_session
      domain: ${hote}
      authelia_url: ${authelia}
      default_redirection_url: https://${hote}/
storage:
  local:
    path: /data/db.sqlite3
notifier:
  filesystem:
    filename: /data/notification.txt
`);
  deconnexion = `${authelia}/logout?rd=${encodeURIComponent(`https://${hote}/`)}`;
} else {
  authelia = (await demander("Adresse de l'Authelia du NAS", { defaut: "https://auth.exemple.fr", cle: "CAMBUSE_AUTHELIA_URL" })).replace(/\/$/, "");
  const domaine = new URL(authelia).hostname.split(".").slice(1).join(".");
  hote = await demander("Nom local de l'application, sous le domaine des cookies d'Authelia", { defaut: `cambuse-local.${domaine}`, cle: "CAMBUSE_HOTE" });
  deconnexion = `${authelia}/logout?rd=${encodeURIComponent(`https://${hote}/`)}`;
}

/* Les certificats : mkcert s'il est là (aucun avertissement), sinon celui de Traefik (à accepter une fois) */
let certificats = "";
try {
  execFileSync("mkcert", ["-cert-file", new URL("cert.pem", DOSSIER).pathname, "-key-file", new URL("cle.pem", DOSSIER).pathname, hote, `*.${hote}`, "auth.cambuse.localhost"], { stdio: "ignore" });
  certificats = `tls:
  certificates:
    - certFile: /etc/traefik/local/cert.pem
      keyFile: /etc/traefik/local/cle.pem
`;
} catch { /* pas de mkcert */ }

const forwardAuth = mode === "local" ? "http://authelia:9091/api/authz/forward-auth" : `${authelia}/api/authz/forward-auth`;
ecrire("dynamique.yml", `# Routes de la pile locale (npm run authelia:preparer), comme le chart Helm sur le NAS :
# Traefik efface tout Remote-User venu du navigateur, puis délègue l'authentification à Authelia.
http:
  routers:
    cambuse:
      rule: "Host(\`${hote}\`)"
      entryPoints: [websecure]
      tls: {}
      middlewares: [sans-remote-user, authelia]
      service: cambuse
${mode === "local" ? `    authelia:
      rule: "Host(\`auth.cambuse.localhost\`)"
      entryPoints: [websecure]
      tls: {}
      service: authelia
` : ""}  middlewares:
    sans-remote-user:
      headers:
        customRequestHeaders:
          Remote-User: ""
    authelia:
      forwardAuth:
        address: ${yaml(forwardAuth)}
        trustForwardHeader: true
        authResponseHeaders: [Remote-User, Remote-Groups, Remote-Name, Remote-Email]
  services:
    cambuse:
      loadBalancer:
        servers:
          - url: http://app:8080
${mode === "local" ? `    authelia:
      loadBalancer:
        servers:
          - url: http://authelia:9091
` : ""}${certificats}`);

ecrire("foyers.yaml", `# Les foyers de la pile locale (npm run authelia:preparer). Ajoutez d'autres personnes au besoin.
foyers:
  - id: wazemmes
    depart: origine
    personnes:
      - identifiant: ${yaml(identifiant)}
        prenom: ${yaml(prenom)}
`);
ecrire("app.env", `CAMBUSE_DECONNEXION_URL=${deconnexion}\n`);
rl.close();

const profil = mode === "local" ? "authelia" : "nas";
console.log(`
Prêt. Ensuite :

  docker compose --profile ${profil} up -d --build --force-recreate
  puis ouvrir https://${hote}/
${mode === "local" ? `
  Chrome et Firefox trouvent seuls cambuse.localhost et auth.cambuse.localhost. Pour Safari, ajouter à /etc/hosts :
    127.0.0.1 cambuse.localhost auth.cambuse.localhost` : `
  Ajouter à /etc/hosts :  127.0.0.1 ${hote}
  Et, sur le NAS, autoriser ${hote} dans les règles d'accès d'Authelia (son domaine de cookie doit le couvrir).`}
${certificats ? "" : "\n  Le certificat est celui de Traefik : le navigateur demande une fois de l'accepter (par nom d'hôte).\n  (brew install mkcert && mkcert -install, puis relancer ce script, pour s'en passer.)\n"}
  Arrêter : docker compose --profile ${profil} down`);
