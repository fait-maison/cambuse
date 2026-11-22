/* ==========================================================================
   Les adresses de l'application (ADR 0006) et les écrans d'avant le foyer :
   chargement, aucun foyer, erreur de chargement.
   ========================================================================== */
import { Switch, Route, Redirect } from "wouter";
import { encresEcran } from "@ds/js/pastille.js";
import { Ambiance, Bouton, Message, Squelette, Vide } from "./composants/index.js";
import { useFoyer } from "./etat/FoyerProvider.jsx";
import { AuMenu, Historique } from "./pages/AuMenu.jsx";
import { Recettes, ReglagesRecettes } from "./pages/Recettes.jsx";
import { Courses } from "./pages/Courses.jsx";
import { Foyer } from "./pages/Foyer.jsx";

const d = (v) => (v === undefined ? undefined : decodeURIComponent(v));

/** Un écran seul, hors des quatre pages (chargement, aucun foyer, erreur). */
function EcranSeul({ children }) {
  return (
    <div className="ecran app">
      <div className="app-ambiance" aria-hidden="true">
        <Ambiance encres={encresEcran("au-menu")} lieu="haut" graine="seul" />
        <Ambiance encres={encresEcran("au-menu")} lieu="bas" graine="seul-bas" />
      </div>
      <main className="app-defile"><div className="app-pile app-seul">{children}</div></main>
    </div>
  );
}

export function App() {
  const { statut, deconnexion } = useFoyer();

  if (statut === "chargement") return <EcranSeul><Squelette rangees={5} /></EcranSeul>;
  if (statut === "aucun-foyer") {
    return (
      <EcranSeul>
        <h1 className="titre-ecran">Veggie Planner</h1>
        <Vide texte="Aucun foyer" actions={deconnexion ? <Bouton libelle="Se déconnecter" icone="sortie" onClick={() => { window.location.href = deconnexion; }} /> : null} />
      </EcranSeul>
    );
  }
  if (statut === "erreur") {
    return (
      <EcranSeul>
        <h1 className="titre-ecran">Veggie Planner</h1>
        <Message ton="erreur" texte="Le foyer n'a pas pu être chargé. Merci de réessayer." action={<Bouton libelle="Réessayer" onClick={() => window.location.reload()} />} />
      </EcranSeul>
    );
  }

  return (
    <ReglagesRecettes>
      <Switch>
        <Route path="/menu/historique/:recette">{(p) => <Historique recette={d(p.recette)} />}</Route>
        <Route path="/menu/historique">{() => <Historique />}</Route>
        <Route path="/menu/:recette">{(p) => <AuMenu recette={d(p.recette)} />}</Route>
        <Route path="/menu">{() => <AuMenu />}</Route>
        <Route path="/courses">{() => <Courses />}</Route>
        <Route path="/recettes/nouvelle">{() => <Recettes mode="nouvelle" />}</Route>
        <Route path="/recettes/:recette/modifier">{(p) => <Recettes mode="modifier" recette={d(p.recette)} />}</Route>
        <Route path="/recettes/:recette">{(p) => <Recettes mode="fiche" recette={d(p.recette)} />}</Route>
        <Route path="/recettes">{() => <Recettes mode="liste" />}</Route>
        <Route path="/foyer">{() => <Foyer />}</Route>
        <Route><Redirect to="/menu" replace /></Route>
      </Switch>
    </ReglagesRecettes>
  );
}

