/* ==========================================================================
   Recettes : la bibliothèque (specs/pages.md, DESIGN.md « Zones »).
   Recherche (nom ou ingrédient), tri A–Z ou par dernière fois cuisinée,
   index A–Z au téléphone ; la fiche ouverte et la saisie à côté à
   l'ordinateur, en plein écran au téléphone.
   ========================================================================== */
import { createContext, useContext, useRef, useState } from "react";
import { useLocation } from "wouter";
import * as F from "@ds/js/formats.js";
import { encresHalo } from "@ds/js/pastille.js";
import { bibliotheque, pourAffichage, recette as trouver } from "../../../regles/index.js";
import { Bouton, Champ, Segment, Onglet, FicheRangee, IndexAZ, Vide } from "../composants/index.js";
import { useFoyer } from "../etat/FoyerProvider.jsx";
import { jourLocal } from "../etat/magasin.js";
import { Coquille, Entete, Grille } from "../coquille/Coquille.jsx";
import { lettreDe, ouvrir, useCollerFiche, useOrdinateur } from "../coquille/outils.js";
import { FicheConnectee } from "./Fiche.jsx";
import { Saisie } from "./Saisie.jsx";

const CHAUDES_ONGLETS = ["orange", "jaune", "rose"];

/* La recherche et le tri restent d'une page à l'autre (l'état de la page, pas l'adresse). */
const Reglages = createContext(null);
export function ReglagesRecettes({ children }) {
  const valeur = useState({ recherche: "", tri: "az" });
  return <Reglages.Provider value={valeur}>{children}</Reglages.Provider>;
}

/** @param {{ mode: "liste" | "fiche" | "nouvelle" | "modifier", recette?: string }} p */
export function Recettes({ mode = "liste", recette: id }) {
  const { etat, faire } = useFoyer();
  const [, naviguer] = useLocation();
  const ordinateur = useOrdinateur();
  const [{ recherche, tri }, setReglages] = useContext(Reglages);
  const refDroite = useRef(null);
  const refRecherche = useRef(null);
  useCollerFiche(refDroite, `${mode}|${id}`);

  const saisie = mode === "nouvelle" || mode === "modifier";
  const aCote = saisie ? <Saisie key={`${mode}|${id}`} id={mode === "modifier" ? id : undefined} /> : mode === "fiche" ? <FicheConnectee id={id} base="/recettes" /> : null;
  const ficheOuverte = mode === "fiche" ? trouver(etat, id) : null;
  const encres = ficheOuverte ? encresHalo(ficheOuverte.ingredients) : CHAUDES_ONGLETS;

  /* Au téléphone, la fiche et la saisie prennent tout l'écran */
  if (!ordinateur && aCote) {
    return <Coquille titre={ficheOuverte?.nom ?? (saisie ? (mode === "nouvelle" ? "Ajouter une recette" : "Modifier la recette") : "Recettes")} encres={encres} graine="recettes"><div className="app-fiche">{aCote}</div></Coquille>;
  }

  const n = etat.recettes.length;
  const liste = bibliotheque(etat, { recherche, tri });
  const aujourdhui = jourLocal();
  const principal = <Bouton libelle="Ajouter une recette" variante="principal" icone="plus" pleine={!ordinateur} action="ajouter-recette" onClick={() => ouvrir(naviguer, "/recettes/nouvelle")} />;
  const compte = !n ? "Aucune recette" : recherche ? F.surTotal(liste.length, n) : F.nombreRecettes(n);
  const effacer = () => { setReglages((r) => ({ ...r, recherche: "" })); refRecherche.current?.focus(); };

  let corps;
  if (!n) corps = <Vide texte="Aucune recette pour l'instant." />;
  else {
    let lettre = "", k = 0;
    const boite = [];
    for (const { r, avec } of liste) {
      if (tri === "az") {
        const L = lettreDe(r.nom);
        if (L !== lettre) { lettre = L; boite.push(<Onglet key={`lettre-${L}`} texte={L} forme="lettre" teinte={(k++ % 6) + 1} id={`lettre-${L}`} />); }
      }
      boite.push(
        <FicheRangee
          key={r.id} recette={pourAffichage(etat, r)} aujourdhui={aujourdhui} tri={tri === "date"} avec={avec} ouverte={ordinateur && mode === "fiche" && id === r.id}
          onOuvrir={() => ouvrir(naviguer, `/recettes/${encodeURIComponent(r.id)}`)}
          onAjouterAuMenu={() => faire("ajouter-au-menu", { recette: r.id })}
          onRetirerDuMenu={() => faire("retirer-du-menu", { recette: r.id })}
        />,
      );
    }
    corps = (
      <>
        <Champ id="recherche" libelle="Chercher une recette" libelleMasque icone="recherche" indication="Nom ou ingrédient" valeur={recherche} effacer role="search"
          refSaisie={refRecherche} onChange={(v) => setReglages((r) => ({ ...r, recherche: v }))} onEffacer={effacer}
          onKeyDown={(e) => { if (e.key === "Escape" && recherche) { e.preventDefault(); effacer(); } }} />
        <Segment libelle="Trier" nom="tri" actif={tri} options={[{ valeur: "az", texte: "A à Z" }, { valeur: "date", texte: "Dernière fois cuisinée" }]}
          onChoisir={(v) => setReglages((r) => ({ ...r, tri: v }))} />
        {liste.length ? <div className="boite">{boite}</div>
          : <Vide texte={`Aucune recette avec « ${recherche} ».`} actions={<Bouton libelle="Effacer la recherche" action="effacer" onClick={effacer} />} />}
      </>
    );
  }

  const gauche = <><Entete titre="Recettes" compte={compte} action={ordinateur ? principal : null} /><div className="app-pile">{corps}</div></>;
  const avecIndex = !ordinateur && n > 0 && tri === "az" && !recherche;
  const index = avecIndex
    ? <IndexAZ lettres={[...new Set(etat.recettes.map((r) => lettreDe(r.nom)))]} onAller={(l) => document.getElementById(`lettre-${l}`)?.scrollIntoView({ block: "start" })} />
    : null;

  return (
    <Coquille titre="Recettes" encres={encres} graine="recettes" principal={ordinateur ? null : principal} index={index}>
      {ordinateur ? <Grille gauche={gauche} droite={aCote} refDroite={refDroite} /> : gauche}
    </Coquille>
  );
}
