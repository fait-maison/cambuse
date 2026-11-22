/* ==========================================================================
   L'état du foyer dans le navigateur (specs/etat-client.md, ADR 0003, 0005).

     confirme   { version, etat }   ce que le serveur a confirmé, geste après geste
     enAttente  [geste…]            mes gestes envoyés, pas encore confirmés
     affiche    = enAttente rejoués sur confirme

   Un geste s'affiche tout de suite (règles partagées), puis part au serveur.
   Les gestes confirmés (réponse du serveur ou flux SSE, le premier arrivé)
   avancent « confirme » dans l'ordre strict des versions. Pur : le réseau
   est injecté (envoyer, relire), testable sans React ni serveur.
   ========================================================================== */
import { appliquer } from "../../../regles/index.js";

const LOCAL = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" });
/** Le jour local du navigateur, AAAA-MM-JJ : le contexte deviné en attendant celui du serveur. */
export const jourLocal = (date = new Date()) => LOCAL.format(date);

/** Les gestes qui touchent une recette donnée (pour la saisie protégée). */
const RECETTE = new Set(["enregistrer-recette", "supprimer-recette"]);

/**
 * @param {object} p
 * @param {{ version: number, etat: object }} p.confirme
 * @param {string} p.personne                       l'identifiant de la personne connectée
 * @param {(geste) => Promise<{ ok: boolean, version?, resultat?, contexte?, erreur?, statut? }>} p.envoyer
 * @param {() => Promise<{ version: number, etat: object }>} p.relire
 * @param {() => string} [p.jour]
 * @param {() => string} [p.nouvelId]
 */
export function creerMagasin({ confirme, personne, envoyer, relire, jour = () => jourLocal(), nouvelId = () => crypto.randomUUID() }) {
  let base = { version: confirme.version, etat: confirme.etat };
  let enAttente = []; /* { geste, contexte, versionServeur? } */
  const recus = new Map(); /* version → événement confirmé, en attente des versions d'avant */
  const mesGestes = new Set();
  let affiche = base.etat;
  let rechargement = null;
  const abonnes = new Set(), externes = new Set(), erreurs = new Set();

  const annoncer = () => { for (const f of abonnes) f(); };

  function recalculer() {
    affiche = enAttente.reduce((e, g) => appliquer(e, g.geste, g.contexte).etat, base.etat);
    annoncer();
  }

  /** Applique à « confirme » les événements qui suivent sa version, dans l'ordre. */
  function avancer() {
    let bouge = false;
    while (recus.has(base.version + 1)) {
      const ev = recus.get(base.version + 1);
      recus.delete(ev.version);
      const geste = { id: ev.id, nom: ev.nom, params: ev.params };
      base = { version: ev.version, etat: appliquer(base.etat, geste, ev.contexte).etat };
      enAttente = enAttente.filter((g) => g.geste.id !== ev.id);
      if (!mesGestes.has(ev.id)) for (const f of externes) f(ev);
      bouge = true;
    }
    for (const v of recus.keys()) if (v <= base.version) recus.delete(v);
    /* Mes gestes déjà appliqués par le serveur, dont l'événement est déjà passé */
    enAttente = enAttente.filter((g) => !(g.versionServeur && g.versionServeur <= base.version));
    if (bouge) recalculer();
  }

  async function recharger() {
    if (rechargement) return rechargement;
    rechargement = (async () => {
      try {
        const frais = await relire();
        if (frais.version >= base.version) {
          base = { version: frais.version, etat: frais.etat };
          for (const v of recus.keys()) if (v <= base.version) recus.delete(v);
          enAttente = enAttente.filter((g) => !(g.versionServeur && g.versionServeur <= base.version));
          avancer();
          recalculer();
        }
      } finally {
        rechargement = null;
      }
    })();
    return rechargement;
  }

  function echouer(id, erreur) {
    enAttente = enAttente.filter((g) => g.geste.id !== id);
    recalculer();
    for (const f of erreurs) f(erreur);
  }

  async function expedier(entree, essai = 1) {
    let r;
    try { r = await envoyer(entree.geste); } catch { r = { ok: false, reseau: true }; }
    if (r.ok) {
      entree.versionServeur = r.version;
      if (r.version > base.version && r.contexte) {
        recus.set(r.version, { version: r.version, id: entree.geste.id, nom: entree.geste.nom, params: entree.geste.params, contexte: r.contexte });
      }
      avancer();
      return;
    }
    /* Un nouvel essai, une fois, avec le même identifiant : le serveur ne l'applique pas deux fois. */
    if ((r.reseau || r.statut >= 500) && essai === 1) {
      await new Promise((res) => setTimeout(res, 800));
      return expedier(entree, 2);
    }
    echouer(entree.geste.id, r.erreur ?? "reseau");
    /* Refusé (introuvable…) : l'état du serveur a bougé sans que je le sache encore. */
    if (r.statut === 404 || r.statut === 400) recharger().catch(() => {});
  }

  return {
    /** L'état affiché : mes gestes en attente rejoués sur l'état confirmé. */
    lire: () => affiche,
    version: () => base.version,
    enAttente: () => enAttente.length,
    abonner(f) { abonnes.add(f); return () => abonnes.delete(f); },
    /** Un geste d'un autre appareil vient d'être confirmé (saisie protégée). */
    surGesteExterne(f) { externes.add(f); return () => externes.delete(f); },
    /** Un de mes gestes a été refusé ou n'a pas pu partir. */
    surErreur(f) { erreurs.add(f); return () => erreurs.delete(f); },

    /**
     * Fait un geste : appliqué tout de suite, puis envoyé. Rend le résultat local
     * (deja, ajoutes, recette…) pour que l'interface réagisse sans attendre.
     */
    faire(nom, params = {}) {
      const geste = { id: nouvelId(), nom, params };
      const contexte = { jour: jour(), personne };
      const r = appliquer(affiche, geste, contexte);
      if (!r.resultat.ok) return r.resultat;
      /* Rien ne change (déjà au menu, article déjà à prendre) : rien à envoyer. */
      if (r.etat === affiche || JSON.stringify(r.etat) === JSON.stringify(affiche)) return r.resultat;
      mesGestes.add(geste.id);
      const entree = { geste, contexte };
      enAttente = [...enAttente, entree];
      affiche = r.etat;
      annoncer();
      expedier(entree);
      return r.resultat;
    },

    /** Un événement du flux SSE. */
    recevoir(type, data) {
      if (type === "geste") {
        if (data.version <= base.version) return;
        recus.set(data.version, data);
        if (data.version > base.version + 1 && ![...Array(data.version - base.version - 1)].every((_, i) => recus.has(base.version + 1 + i))) {
          /* Le flux livre les gestes dans l'ordre : un trou veut dire des gestes manqués. */
          recharger().catch(() => {});
          return;
        }
        avancer();
      } else if (type === "recharger") {
        recharger().catch(() => {});
      } else if (type === "bonjour") {
        if (data.version > base.version && !recus.has(base.version + 1)) recharger().catch(() => {});
      }
    },

    recharger,
  };
}
