/* Petits outils de la coquille et des pages. */
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";

/** L'ordinateur, comme le conteneur « ecran » du design system : 60rem et plus. */
const REQUETE = "(min-width: 60rem)";
const abonnerTaille = (f) => { const m = window.matchMedia(REQUETE); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
export const useOrdinateur = () => useSyncExternalStore(abonnerTaille, () => window.matchMedia(REQUETE).matches, () => false);

/** Les adresses des pages (ADR 0006). */
export const ADRESSES = { "au-menu": "/menu", courses: "/courses", recettes: "/recettes", foyer: "/foyer" };
export const adresseRecette = (base, id) => `${base}/${encodeURIComponent(id)}`;

/**
 * Ouvrir un écran depuis la page pousse une entrée d'historique, marquée ; le fermer revient
 * en arrière si on y est arrivé ainsi, sinon remplace l'adresse (lien reçu, rechargement).
 */
export function ouvrir(naviguer, adresse) {
  naviguer(adresse, { state: { depuisPage: true } });
}
export function fermer(naviguer, adresseDeRepli) {
  if (window.history.state?.depuisPage) window.history.back();
  else naviguer(adresseDeRepli, { replace: true });
}

/** Lettre d'intercalaire d'un nom : sans accent, « Œ » rangé à « O ». */
export const lettreDe = (nom) => { const l = nom.normalize("NFD")[0].toLocaleUpperCase("fr-FR"); return l === "Œ" ? "O" : l; };

/**
 * La fiche ouverte à l'ordinateur reste en vue. Plus longue que l'écran, elle défile avec la
 * page et se fixe quand son bas arrive en vue (un « sticky » dont le haut devient négatif).
 */
export function useCollerFiche(ref, dependance) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const defile = el.closest(".app-defile");
    const regler = () => {
      const marge = 24, h = el.offsetHeight, v = defile?.clientHeight ?? window.innerHeight;
      el.style.top = `${Math.min(marge, v - h - marge)}px`;
    };
    regler();
    const o = new ResizeObserver(regler);
    o.observe(el);
    window.addEventListener("resize", regler);
    return () => { o.disconnect(); window.removeEventListener("resize", regler); };
  }, [ref, dependance]);
}

/** Une valeur qui s'efface après un temps (le tampon qui vient d'être posé, la ligne signalée). */
export function useFugace(duree = 1200) {
  const [valeur, setValeur] = useState(null);
  useEffect(() => {
    if (valeur === null) return undefined;
    const t = setTimeout(() => setValeur(null), duree);
    return () => clearTimeout(t);
  }, [valeur, duree]);
  return [valeur, setValeur];
}
