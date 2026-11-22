/* ==========================================================================
   Au menu et l'historique (specs/pages.md, DESIGN.md « Zones »).
   Au menu : les plats à cuisiner, posés sans ordre, puis les 6 derniers
   plats cuisinés tamponnés de leur date. L'historique : tous les plats
   cuisinés, par mois, les plus récents d'abord.
   ========================================================================== */
import { useRef } from "react";
import { useLocation } from "wouter";
import * as F from "@ds/js/formats.js";
import { encresEcran, encresHalo } from "@ds/js/pastille.js";
import { derniers, journal, pourAffichage, recette as trouver, cuisineDu } from "../../../regles/index.js";
import { Bouton, FichePosee, FicheRangee, Onglet, Vide } from "../composants/index.js";
import { useFoyer } from "../etat/FoyerProvider.jsx";
import { jourLocal } from "../etat/magasin.js";
import { Coquille, Entete, Grille } from "../coquille/Coquille.jsx";
import { ouvrir, useCollerFiche, useFugace, useOrdinateur } from "../coquille/outils.js";
import { FicheConnectee } from "./Fiche.jsx";

/** Les encres d'un écran ; quand une fiche est ouverte, celles de son halo. */
const encresAvec = (etat, id, sinon) => { const r = id && trouver(etat, id); return r ? encresHalo(r.ingredients) : sinon; };

export function AuMenu({ recette: id }) {
  const { etat, faire } = useFoyer();
  const [, naviguer] = useLocation();
  const ordinateur = useOrdinateur();
  const [nouveau, setNouveau] = useFugace(1500);
  const refDroite = useRef(null);
  useCollerFiche(refDroite, id);
  const encres = encresAvec(etat, id, encresEcran("au-menu"));

  if (id && !ordinateur) {
    return <Coquille titre={trouver(etat, id)?.nom ?? "Au menu"} encres={encres} graine="au-menu"><div className="app-fiche"><FicheConnectee id={id} base="/menu" /></div></Coquille>;
  }

  const aujourdhui = jourLocal();
  const plats = etat.menu.map((x) => trouver(etat, x)).filter(Boolean).map((r) => pourAffichage(etat, r));
  const cuits = derniers(etat);
  const ouvrirFiche = (r) => ouvrir(naviguer, `/menu/${encodeURIComponent(r)}`);
  const principal = <Bouton libelle="Ajouter des plats" variante="principal" icone="plus" pleine={!ordinateur} action="aller" valeur="recettes" onClick={() => naviguer("/recettes")} />;

  const table = plats.length
    ? <div className="table">{plats.map((r) => (
        <FichePosee key={r.id} recette={r} ouverte={ordinateur && id === r.id} onOuvrir={() => ouvrirFiche(r.id)}
          onCuisinee={() => { faire("marquer-cuisinee", { recette: r.id }); setNouveau(r.id); }} />
      ))}</div>
    : <Vide texte="Aucun plat au menu." />;

  const cuisines = cuits.length ? (
    <section className="app-groupe" aria-labelledby="t-cuisines">
      <h2 className="etiquette" id="t-cuisines">Cuisinés</h2>
      <div className="table">
        {cuits.map((c, i) => {
          const r = trouver(etat, c.recette);
          return r ? (
            <FichePosee key={c.id} recette={pourAffichage(etat, r)} petite date={c.jour} aujourdhui={aujourdhui} angle={i}
              nouveau={i === 0 && nouveau === c.recette} ouverte={ordinateur && id === c.recette} onOuvrir={() => ouvrirFiche(c.recette)}
              onEnleverTampon={(jour) => { const x = cuisineDu(etat, c.recette, jour); if (x) faire("enlever-tampon", { cuisine: x.id }); }} />
          ) : null;
        })}
      </div>
      <Bouton libelle="Tout l'historique" variante="lien" action="aller" valeur="historique" onClick={() => naviguer("/menu/historique")} />
    </section>
  ) : null;

  const gauche = <><Entete titre="Au menu" compte={F.aCuisiner(plats.length)} action={ordinateur ? principal : null} /><div className="app-pile">{table}{cuisines}</div></>;
  return (
    <Coquille titre="Au menu" encres={encres} graine="au-menu" principal={ordinateur ? null : principal}>
      {ordinateur ? <Grille gauche={gauche} droite={id ? <FicheConnectee id={id} base="/menu" /> : null} g={7} refDroite={refDroite} /> : gauche}
    </Coquille>
  );
}

export function Historique({ recette: id }) {
  const { etat, faire } = useFoyer();
  const [, naviguer] = useLocation();
  const ordinateur = useOrdinateur();
  const refDroite = useRef(null);
  useCollerFiche(refDroite, id);
  const encres = encresAvec(etat, id, encresEcran("historique"));

  if (id && !ordinateur) {
    return <Coquille titre={trouver(etat, id)?.nom ?? "Historique"} encres={encres} graine="historique"><div className="app-fiche"><FicheConnectee id={id} base="/menu/historique" /></div></Coquille>;
  }

  const aujourdhui = jourLocal();
  const j = journal(etat);
  const liste = [];
  let mois = "", n = 0;
  for (const c of j) {
    const r = trouver(etat, c.recette);
    if (!r) continue;
    const m = c.jour.slice(0, 7);
    if (m !== mois) { mois = m; liste.push(<Onglet key={`mois-${m}`} texte={F.moisHistorique(c.jour, aujourdhui)} forme="lettre" teinte={(n++ % 6) + 1} />); }
    liste.push(
      <FicheRangee key={c.id} recette={pourAffichage(etat, r)} meta={`Cuisinée le ${F.dateCourte(c.jour, aujourdhui)}`} ouverte={ordinateur && id === c.recette}
        onOuvrir={() => ouvrir(naviguer, `/menu/historique/${encodeURIComponent(c.recette)}`)}
        onAjouterAuMenu={() => faire("ajouter-au-menu", { recette: c.recette })}
        onRetirerDuMenu={() => faire("retirer-du-menu", { recette: c.recette })} />,
    );
  }

  const gauche = (
    <>
      <div className="app-retour"><Bouton libelle="Au menu" variante="lien" icone="retour" action="aller" valeur="au-menu" onClick={() => naviguer("/menu")} /></div>
      <Entete titre="Historique" compte={F.platsCuisines(j.length)} />
      {j.length ? <div className="boite">{liste}</div> : <Vide texte="Aucun plat cuisiné pour l'instant." />}
    </>
  );
  return (
    <Coquille titre="Historique" encres={encres} graine="historique">
      {ordinateur ? <Grille gauche={gauche} droite={id ? <FicheConnectee id={id} base="/menu/historique" /> : null} refDroite={refDroite} /> : gauche}
    </Coquille>
  );
}
