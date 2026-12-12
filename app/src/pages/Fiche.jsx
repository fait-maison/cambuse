/* ==========================================================================
   La fiche d'une recette, branchée sur le foyer (specs/pages.md) : plein
   écran au téléphone, à côté de la liste à l'ordinateur. Et « Recette
   introuvable » pour une adresse de recette inconnue du foyer.
   ========================================================================== */
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { recette as trouver, pourAffichage, statut, cuisineDu, dansGarde } from "../../../regles/index.js";
import { FicheOuverte, Confirmation, Vide } from "../composants/index.js";
import { useFoyer } from "../etat/FoyerProvider.jsx";
import { jourLocal } from "../etat/magasin.js";
import { fermer, ouvrir, useFugace, useOrdinateur } from "../coquille/outils.js";

export function Introuvable() {
  return <Vide texte="Recette introuvable" actions={<Link href="/recettes" className="bouton" data-variante="lien"><span className="bouton-libelle">Recettes</span></Link>} />;
}

/**
 * @param {object} p
 * @param {string} p.id       la recette
 * @param {string} p.base     l'adresse de la page d'où elle s'ouvre (/recettes, /menu, /menu/historique)
 */
export function FicheConnectee({ id, base }) {
  const { etat, faire, informer } = useFoyer();
  const [, naviguer] = useLocation();
  const ordinateur = useOrdinateur();
  const [confirmer, setConfirmer] = useState(false);
  const [nouveau, setNouveau] = useFugace(1500);
  const r = trouver(etat, id);
  if (!r) return <Introuvable />;

  const garder = () => { setConfirmer(false); requestAnimationFrame(() => document.querySelector('.fiche[data-position="ouverte"] [data-action="supprimer"]')?.focus()); };
  const confirmation = confirmer
    ? <Confirmation phrase="La recette et ses tampons seront supprimés." oui="Supprimer la recette" cle="recette" onGarder={garder}
        onConfirmer={() => { faire("supprimer-recette", { recette: id }); informer("Recette supprimée."); naviguer("/recettes", { replace: true }); }} />
    : null;

  return (
    <FicheOuverte
      key={id}
      recette={pourAffichage(etat, r)}
      statut={statut(etat, id)}
      aujourdhui={jourLocal()}
      maxTampons={ordinateur ? 8 : 6}
      nouveau={nouveau === id}
      garde={r.ingredients.filter((nom) => dansGarde(etat, nom))}
      confirmation={confirmation}
      mouvement="sortie"
      onFermer={() => fermer(naviguer, base)}
      onModifier={() => ouvrir(naviguer, `/recettes/${encodeURIComponent(id)}/modifier`)}
      onSupprimer={() => setConfirmer(true)}
      onAjouterAuMenu={() => faire("ajouter-au-menu", { recette: id })}
      onRetirerDuMenu={() => faire("retirer-du-menu", { recette: id })}
      onCuisinee={() => { faire("marquer-cuisinee", { recette: id }); setNouveau(id); }}
      onEnleverTampon={(jour) => { const c = cuisineDu(etat, id, jour); if (c) faire("enlever-tampon", { cuisine: c.id }); }}
    />
  );
}
