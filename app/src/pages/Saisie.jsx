/* ==========================================================================
   Ajouter ou modifier une recette : la fiche vierge (specs/pages.md).
   La saisie vit dans le formulaire et n'est jamais remplacée ; si la recette
   change sur un autre appareil pendant la saisie, un avertissement le dit
   (ADR 0005). Enregistrer garde la version saisie.
   ========================================================================== */
import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { recette as trouver } from "../../../regles/index.js";
import { FicheVierge } from "../composants/index.js";
import { useFoyer, useSaisieRecette } from "../etat/FoyerProvider.jsx";
import { fermer } from "../coquille/outils.js";
import { Introuvable } from "./Fiche.jsx";

const AVERTISSEMENTS = { changee: "Modifiée sur un autre appareil.", supprimee: "Supprimée sur un autre appareil." };

/** @param {{ id?: string }} p  sans id : une recette nouvelle */
export function Saisie({ id }) {
  const { etat, faire } = useFoyer();
  const [, naviguer] = useLocation();
  const existante = id ? trouver(etat, id) : null;
  /* La saisie part de la recette telle qu'elle est à l'ouverture */
  const [depart] = useState(() => ({ nom: existante?.nom ?? "", texte: existante?.ingredients.join("\n") ?? "" }));
  const [nom, setNom] = useState(depart.nom);
  const [texte, setTexte] = useState(depart.texte);
  const [erreurNom, setErreurNom] = useState(null);
  const nouvelId = useMemo(() => crypto.randomUUID(), []);
  const signal = useSaisieRecette(id);

  if (id && !existante && !signal) return <Introuvable />;

  const vierge = !nom.trim() && !texte.trim();
  const enregistrer = () => {
    if (!nom.trim()) { setErreurNom("La recette a besoin d'un nom."); document.getElementById("saisie-nom")?.focus(); return; }
    const cible = id ?? nouvelId;
    const r = faire("enregistrer-recette", { recette: cible, nom, texte });
    if (!r.ok) return;
    /* Modifier : retour à la fiche d'où l'on venait. Ajouter : la fiche de la recette prend la place de la saisie. */
    if (id) fermer(naviguer, `/recettes/${encodeURIComponent(id)}`);
    else naviguer(`/recettes/${encodeURIComponent(cible)}`, { replace: true, state: window.history.state });
  };

  return (
    <FicheVierge
      id="saisie"
      titre={id ? "Modifier la recette" : "Ajouter une recette"}
      nom={nom}
      texte={texte}
      erreurNom={erreurNom}
      etat={vierge ? "vierge" : "saisie"}
      cle={id}
      avertissement={signal ? AVERTISSEMENTS[signal] : undefined}
      onNom={(v) => { setNom(v); if (v.trim()) setErreurNom(null); }}
      onTexte={setTexte}
      onAnnuler={() => fermer(naviguer, id ? `/recettes/${encodeURIComponent(id)}` : "/recettes")}
      onEnregistrer={enregistrer}
    />
  );
}
