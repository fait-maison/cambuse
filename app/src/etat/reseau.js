/* ==========================================================================
   Le réseau : les routes de l'API et le flux SSE (specs/api.md, specs/synchro.md).
   Une session Authelia expirée se voit à un 401 ou à une redirection vers la
   page de connexion (refusée par fetch) : la page se recharge, Authelia
   reprend la main, puis renvoie vers l'application.
   ========================================================================== */

export class SessionExpiree extends Error {}

async function lire(adresse) {
  let r;
  try {
    r = await fetch(adresse, { headers: { Accept: "application/json" }, credentials: "same-origin", cache: "no-store" });
  } catch (e) {
    throw Object.assign(new Error("reseau"), { reseau: true, cause: e });
  }
  if (r.status === 401 || r.redirected) throw new SessionExpiree();
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(corps.erreur ?? `http-${r.status}`), { statut: r.status, corps });
  return corps;
}

export const lireMoi = () => lire("/api/moi");
export const lireEtat = () => lire("/api/etat");

/** Envoie un geste ; ne lève jamais : rend { ok, version, resultat, contexte } ou { ok: false, statut, erreur, reseau }. */
export async function envoyerGeste(geste) {
  let r;
  try {
    r = await fetch(`/api/gestes/${geste.nom}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ id: geste.id, ...geste.params }),
    });
  } catch {
    return { ok: false, reseau: true };
  }
  if (r.status === 401 || r.redirected) { recharger(); return { ok: false, statut: 401, erreur: "non-authentifie" }; }
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, statut: r.status, erreur: corps.erreur ?? `http-${r.status}` };
  return { ok: true, ...corps };
}

export function recharger() {
  window.location.reload();
}

/**
 * Le flux SSE du foyer. Rouvert de lui-même par EventSource (Last-Event-ID) ; s'il se ferme
 * pour de bon (erreur HTTP), il est rouvert après un temps, et au retour au premier plan.
 * @param {{ depuis: () => number, recevoir: (type, data) => void, surEtat?: (ouvert: boolean) => void }} p
 */
export function ouvrirFlux({ depuis, recevoir, surEtat }) {
  let source = null, minuterie = null, arrete = false, delai = 1000;

  const ouvrir = () => {
    if (arrete) return;
    clearTimeout(minuterie);
    source?.close();
    source = new EventSource(`/api/flux?depuis=${depuis()}`);
    source.addEventListener("open", () => { delai = 1000; surEtat?.(true); });
    for (const type of ["geste", "bonjour", "recharger"]) {
      source.addEventListener(type, (e) => { try { recevoir(type, JSON.parse(e.data)); } catch { /* événement illisible */ } });
    }
    source.addEventListener("error", () => {
      surEtat?.(false);
      if (source.readyState === EventSource.CLOSED) {
        minuterie = setTimeout(ouvrir, delai);
        delai = Math.min(delai * 2, 30000);
      }
    });
  };

  const auPremierPlan = () => {
    if (document.visibilityState === "visible" && (!source || source.readyState === EventSource.CLOSED)) ouvrir();
  };
  document.addEventListener("visibilitychange", auPremierPlan);
  ouvrir();

  return () => {
    arrete = true;
    clearTimeout(minuterie);
    source?.close();
    document.removeEventListener("visibilitychange", auPremierPlan);
  };
}
