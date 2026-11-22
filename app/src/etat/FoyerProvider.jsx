/* ==========================================================================
   Le foyer pour les pages (specs/etat-client.md) : charge la personne et
   l'état, ouvre le flux, et donne useFoyer() et useSaisieRecette().
   ========================================================================== */
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { creerMagasin } from "./magasin.js";
import { lireMoi, lireEtat, envoyerGeste, ouvrirFlux, recharger, SessionExpiree } from "./reseau.js";

const Contexte = createContext(null);
const RESEAU = { lireMoi, lireEtat, envoyerGeste, ouvrirFlux };

/**
 * statut : "chargement" | "pret" | "aucun-foyer" | "erreur".
 * reseau : remplaçable dans les tests (lireMoi, lireEtat, envoyerGeste, ouvrirFlux).
 */
export function FoyerProvider({ children, reseau = RESEAU }) {
  const [etatChargement, setChargement] = useState({ statut: "chargement" });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let fermerFlux = null, annule = false, retirerErreur = null;
    (async () => {
      try {
        const moi = await reseau.lireMoi();
        const { version, etat } = await reseau.lireEtat();
        if (annule) return;
        const magasin = creerMagasin({ confirme: { version, etat }, personne: moi.personne.identifiant, envoyer: reseau.envoyerGeste, relire: reseau.lireEtat });
        retirerErreur = magasin.surErreur(() => setMessage({ ton: "erreur", texte: "Le changement n'a pas été enregistré. Merci de réessayer.", cle: Date.now() }));
        fermerFlux = reseau.ouvrirFlux({ depuis: () => magasin.version(), recevoir: magasin.recevoir });
        setChargement({ statut: "pret", moi, magasin });
      } catch (e) {
        if (annule) return;
        if (e instanceof SessionExpiree) { recharger(); return; }
        if (e.statut === 403 && e.corps?.erreur === "aucun-foyer") setChargement({ statut: "aucun-foyer", deconnexion: e.corps.deconnexion });
        else setChargement({ statut: "erreur" });
      }
    })();
    return () => { annule = true; fermerFlux?.(); retirerErreur?.(); };
  }, [reseau]);

  const valeur = useMemo(() => ({ ...etatChargement, message, setMessage }), [etatChargement, message]);
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

const rien = () => () => {};

/** L'état affiché du foyer, la personne, et faire(nom, params). */
export function useFoyer() {
  const c = useContext(Contexte);
  if (!c) throw new Error("useFoyer hors de FoyerProvider");
  const m = c.magasin;
  const etat = useSyncExternalStore(m ? m.abonner : rien, m ? m.lire : () => null);
  return {
    statut: c.statut,
    pret: c.statut === "pret",
    etat,
    moi: c.moi,
    deconnexion: c.moi?.deconnexion ?? c.deconnexion ?? null,
    faire: m ? m.faire : () => ({ ok: false, erreur: "pas-pret" }),
    magasin: m,
    message: c.message,
    informer: (texte, ton = "confirmation") => c.setMessage({ ton, texte, cle: Date.now() }),
    effacerMessage: () => c.setMessage(null),
  };
}

/**
 * La saisie protégée (ADR 0005) : la recette ouverte dans la fiche vierge a-t-elle été modifiée
 * ou supprimée sur un autre appareil pendant la saisie ? Rend null, "changee" ou "supprimee".
 */
export function useSaisieRecette(id) {
  const { magasin } = useFoyer();
  const [signal, setSignal] = useState(null);
  const idRef = useRef(id);
  idRef.current = id;
  useEffect(() => {
    setSignal(null);
    if (!magasin || !id) return undefined;
    return magasin.surGesteExterne((ev) => {
      if (ev.params?.recette !== idRef.current) return;
      if (ev.nom === "supprimer-recette") setSignal("supprimee");
      else if (ev.nom === "enregistrer-recette") setSignal("changee");
    });
  }, [magasin, id]);
  return signal;
}
