/* ==========================================================================
   La coquille de chaque écran (specs/pages.md) : la navigation (en bas au
   téléphone, en haut à l'ordinateur), les taches à fond perdu, ce qui défile,
   le bouton principal collé en bas au téléphone, la confirmation brève.
   Titre du document et focus sur le titre à chaque changement d'adresse.
   ========================================================================== */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Navigation, Ambiance, Message } from "../composants/index.js";
import { useFoyer } from "../etat/FoyerProvider.jsx";
import { ADRESSES, useOrdinateur } from "./outils.js";

const Annonce = createContext(() => {});
/** Une annonce pour les lecteurs d'écran (« carottes : déjà dans la liste »). */
export const useAnnoncer = () => useContext(Annonce);

const actif = (chemin) => (chemin.startsWith("/courses") ? "courses" : chemin.startsWith("/recettes") ? "recettes" : chemin.startsWith("/foyer") ? "foyer" : "au-menu");

function LienNavigation({ href, ...autres }) {
  return <Link href={href} {...autres} />;
}

/**
 * @param {object} p
 * @param {string} p.titre        le titre du document (« Recettes »)
 * @param {string[]} p.encres     trois encres d'ambiance
 * @param {string[]} [p.lieux]    où vont les deux groupes de taches
 * @param {string} [p.graine]     la graine des taches (la page)
 * @param {React.ReactNode} [p.principal]  le bouton principal (téléphone)
 * @param {React.ReactNode} [p.index]      l'index A–Z (téléphone)
 */
export function Coquille({ titre, encres, lieux = ["haut", "bas"], graine, principal, index, children }) {
  const [chemin] = useLocation();
  const ordinateur = useOrdinateur();
  const { message, effacerMessage } = useFoyer();
  const defile = useRef(null);
  const [annonce, setAnnonce] = useState("");

  /* Un titre par écran ; le focus va sur le titre quand l'adresse change (pas au premier affichage) */
  const premier = useRef(true);
  useEffect(() => { document.title = titre ? `${titre} · Veggie Planner` : "Veggie Planner"; }, [titre]);
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    const h1 = defile.current?.querySelector(".titre-ecran, .fiche-titre, .fiche-barre-titre");
    if (h1) { if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    if (!ordinateur || !chemin.match(/\/(menu|recettes)\/[^/]+/)) defile.current?.scrollTo({ top: 0 });
  }, [chemin]); // eslint-disable-line react-hooks/exhaustive-deps

  /* La confirmation brève reste 4 secondes ; un message d'erreur, 8 */
  const [etape, setEtape] = useState("arrivee");
  useEffect(() => {
    if (!message) return undefined;
    setEtape("arrivee");
    const a = setTimeout(() => setEtape("depart"), message.ton === "erreur" ? 8000 : 4000);
    const b = setTimeout(() => effacerMessage(), (message.ton === "erreur" ? 8000 : 4000) + 200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [message?.cle]); // eslint-disable-line react-hooks/exhaustive-deps

  const annoncer = (texte) => { setAnnonce(""); requestAnimationFrame(() => setAnnonce(texte)); };
  const nav = <Navigation active={actif(chemin)} adresse={(cle) => ADRESSES[cle]} Lien={LienNavigation} />;
  const [lieuA, lieuB] = lieux;

  return (
    <Annonce.Provider value={annoncer}>
      <div className="ecran app">
        <div className="app-ambiance" aria-hidden="true">
          <Ambiance key={`${graine}|${encres.join()}|${lieuA}`} encres={encres} lieu={lieuA} graine={graine} />
          <Ambiance key={`${graine}-bas|${encres.join()}|${lieuB}`} encres={encres} lieu={lieuB} graine={`${graine}-bas`} />
        </div>
        <div className="app-haut">{ordinateur ? nav : null}</div>
        <main className={`app-defile${!ordinateur && principal ? " effacement-bas" : ""}`} ref={defile} data-index={index ? "" : undefined} tabIndex={-1}>
          {children}
        </main>
        {index ? <div className="app-index">{index}</div> : null}
        <div className="app-bas">
          {message ? <div className="app-message"><Message ton={message.ton} texte={message.texte} mouvement={etape} /></div> : null}
          {principal && !ordinateur ? <div className="app-principal">{principal}</div> : null}
          {ordinateur ? null : nav}
        </div>
        <p className="masque" aria-live="polite">{annonce}</p>
      </div>
    </Annonce.Provider>
  );
}

/** L'en-tête d'un écran : le titre, son compteur, et une action à droite. */
export function Entete({ titre, compte, action, children }) {
  return (
    <header className="app-entete">
      <div className="app-titre">
        <h1 className="titre-ecran">{titre}</h1>
        {compte ? <p className="compteur">{compte}</p> : null}
        {children}
      </div>
      {action ? <div className="app-entete-action">{action}</div> : null}
    </header>
  );
}

/** La liste à gauche, la fiche à droite (ordinateur). */
export function Grille({ gauche, droite, g = 5, refDroite, droiteLibre }) {
  return (
    <div className="app-grille" data-gauche={g}>
      <div className="app-gauche">{gauche}</div>
      <div className={`app-droite${droiteLibre ? " app-droite-libre" : ""}`} ref={refDroite}>{droite}</div>
    </div>
  );
}
