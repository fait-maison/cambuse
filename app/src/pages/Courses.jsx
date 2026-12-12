/* ==========================================================================
   Courses : la liste de courses, par enseigne (specs/pages.md, DESIGN.md).
   Au téléphone, une enseigne à la fois (onglets), « Choisir l'enseigne »
   pour un article à répartir ; à l'ordinateur, toutes les enseignes côte à
   côte, et l'on glisse un article d'une feuille à l'autre.
   ========================================================================== */
import { useLayoutEffect, useState } from "react";
import { useLocation } from "wouter";
import * as F from "@ds/js/formats.js";
import { groupes, estBasique, basiquesTousAPrendre, laissesDeCote, nombrePlats, enseigne as trouverEnseigne } from "../../../regles/index.js";
import { Bouton, Champ, Confirmation, Feuille, LigneArticle, LigneAjout, ChoixEnseigne, Onglets, Vide } from "../composants/index.js";
import { useFoyer } from "../etat/FoyerProvider.jsx";
import { Coquille, Entete, useAnnoncer } from "../coquille/Coquille.jsx";
import { useFugace, useOrdinateur } from "../coquille/outils.js";

const CHAUDES_ONGLETS = ["orange", "jaune", "rose"];

export function Courses() {
  const { etat, faire, informer } = useFoyer();
  const [, naviguer] = useLocation();
  const ordinateur = useOrdinateur();
  const annoncer = useAnnoncer();
  const [actif, setActif] = useState(null);
  const [choix, setChoix] = useState(null);
  const [purge, setPurge] = useState(false);
  const [ajout, setAjout] = useState("");
  const [signal, setSignal] = useFugace(1600);
  const [glisse, setGlisse] = useState(null);
  const [cible, setCible] = useState(null);

  /* Au téléphone, l'onglet choisi vient en tête de la rangée (aussi loin qu'elle défile) */
  useLayoutEffect(() => {
    const tabs = document.querySelector(".app-onglets .onglets");
    if (!tabs) return;
    const on = tabs.querySelector('[aria-selected="true"]');
    tabs.scrollLeft = on ? on.offsetLeft - tabs.offsetLeft - parseFloat(getComputedStyle(tabs).paddingLeft) : 0;
  });

  const total = etat.articles.length, pris = etat.articles.filter((a) => a.pris).length;
  const gs = groupes(etat, { toutes: ordinateur });

  /** Ajoute un article ; déjà à prendre, sa ligne se signale (et son onglet s'ouvre au téléphone). */
  const ajouterArticle = (nom, cle) => {
    const r = faire("ajouter-article", { nom, ...(cle && cle !== "repartir" ? { enseigne: cle } : {}) });
    if (r.deja) {
      const a = etat.articles.find((x) => x.id === r.deja);
      setSignal(r.deja);
      if (!ordinateur && a) setActif(a.enseigne && trouverEnseigne(etat, a.enseigne) ? a.enseigne : "repartir");
      if (a) annoncer(`${a.nom} : déjà dans la liste`);
    }
  };

  const fermerPurge = () => { setPurge(false); requestAnimationFrame(() => document.querySelector('[data-action="retirer-pris"]')?.focus()); };
  const tete = (
    <>
      <Entete titre="Courses" compte={F.surTotal(pris, total)}
        action={purge ? null : <Bouton libelle="Retirer les articles pris" taille="petit" desactive={!pris} action="retirer-pris" onClick={() => setPurge(true)} />} />
      {purge ? (() => {
        const p = F.retirerPris(pris, total);
        return <div className="app-confirmation"><Confirmation phrase={p.phrase} oui={p.action} non="Annuler" cle="pris" onGarder={fermerPurge} onConfirmer={() => { faire("retirer-pris"); setPurge(false); }} /></div>;
      })() : null}
    </>
  );

  const basiques = (
    <Bouton libelle="Ajouter les basiques" icone="plus" desactive={!etat.basiques.length || basiquesTousAPrendre(etat)} action="basiques"
      onClick={() => { const r = faire("ajouter-basiques"); if (r.ajoutes) informer(F.basiquesAjoutes(r.ajoutes)); }} />
  );
  const laisses = laissesDeCote(etat);
  const garde = laisses.length ? (
    <p className="app-garde">
      {F.typo(`Pas ajoutés, déjà à la maison : ${laisses.join(", ")}.`)}{" "}
      <Bouton libelle="Modifier le garde-manger" variante="lien" action="aller" valeur="foyer" onClick={() => naviguer("/foyer")} />
    </p>
  ) : null;
  /* Entrée ajoute l'article : pas de bouton « Ajouter » */
  const champAjout = (
    <Champ id="ajout-article" libelle="Ajouter un article" libelleMasque indication="Ajouter un article" valeur={ajout} onChange={setAjout}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (ajout.trim()) { ajouterArticle(ajout); setAjout(""); } } }} />
  );

  const lignes = (g, { poignee } = {}) => g.articles.flatMap((a) => {
    const droite = g.repartir && !ordinateur
      ? <Bouton libelle="Choisir l'enseigne" taille="petit" action="choisir-ouvrir" valeur={a.id} aria-expanded={String(choix === a.id)} onClick={() => setChoix(choix === a.id ? null : a.id)} />
      : undefined;
    const ligne = (
      <LigneArticle key={a.id} id={`art-${a.id}`} cle={a.id} nom={a.nom} pris={a.pris} basique={estBasique(etat, a)} nombre={nombrePlats(a)} poignee={poignee}
        etat={glisse === a.id ? "trou" : signal === a.id ? "signal" : undefined} droite={droite}
        onPrendre={(p) => faire(p ? "prendre" : "reprendre", { article: a.id })}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", a.nom);
          const li = e.currentTarget.closest("li");
          if (li) e.dataTransfer.setDragImage(li, 24, 24);
          requestAnimationFrame(() => setGlisse(a.id));
        }}
        onDragEnd={() => { setGlisse(null); setCible(null); }} />
    );
    if (choix !== a.id) return [ligne];
    return [ligne, <ChoixEnseigne key={`choix-${a.id}`} article={a.nom} enseignes={etat.enseignes.filter((x) => x.id !== a.enseigne).map((x) => ({ cle: x.id, nom: x.nom }))}
      onChoisir={(cle) => { faire("choisir-enseigne", { article: a.id, enseigne: cle }); setChoix(null); }} />];
  });

  const echap = (e) => { if (e.key === "Escape" && choix) { setChoix(null); } };

  let contenu;
  if (!total) {
    contenu = (
      <>
        {tete}
        <Vide texte="La liste de courses est vide." actions={<Bouton libelle="Choisir des plats" variante="lien" action="aller" valeur="recettes" onClick={() => naviguer("/recettes")} />} />
        <div className="app-pile">{champAjout}<div>{basiques}</div></div>
      </>
    );
  } else if (ordinateur) {
    const glisserSur = (g) => ({
      onDragOver: (e) => {
        if (!glisse || g.repartir || !trouverEnseigne(etat, g.cle)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (cible !== g.cle) setCible(g.cle);
      },
      onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget) && cible === g.cle) setCible(null); },
      onDrop: (e) => {
        if (!glisse || g.repartir) return;
        e.preventDefault();
        faire("choisir-enseigne", { article: glisse, enseigne: g.cle });
        setGlisse(null); setCible(null);
      },
    });
    contenu = (
      <>
        <div className="app-courses-tete">{tete}<div className="app-ajout">{champAjout}{basiques}</div></div>
        <div className="app-feuilles">
          {gs.map((g) => (
            <Feuille key={g.cle} cle={g.cle} onglet={g.repartir ? undefined : { texte: g.nom, teinte: g.teinte }} titre={g.repartir ? "À répartir" : undefined}
              compte={g.articles.length ? F.surTotal(g.articles.filter((a) => a.pris).length, g.articles.length) : undefined}
              pointilles={g.repartir} cible={cible === g.cle} {...glisserSur(g)}>
              {lignes(g, { poignee: true })}
            </Feuille>
          ))}
        </div>
        {garde}
      </>
    );
  } else {
    const g = gs.find((x) => x.cle === actif) ?? gs[0];
    contenu = (
      <>
        {tete}
        <div className="app-onglets">
          <Onglets liste={gs.map((x) => ({ texte: x.nom, compte: x.articles.length, teinte: x.teinte, forme: x.repartir ? "repartir" : "enseigne", actif: x.cle === g.cle, cle: x.cle }))}
            onChoisir={(cle) => { setActif(cle); setChoix(null); }} />
        </div>
        <Feuille cle={g.cle} titre={g.nom} compte={F.surTotal(g.articles.filter((a) => a.pris).length, g.articles.length)} pointilles={g.repartir}>
          {lignes(g)}
          <LigneAjout key={`ajout-${g.cle}`} id={`ajout-${g.cle}`} cle={g.cle} indication="Ajouter un article" onAjouter={(nom) => ajouterArticle(nom, g.cle)} />
        </Feuille>
        <div className="app-basiques">{basiques}</div>
        {garde}
      </>
    );
  }

  return (
    <Coquille titre="Courses" encres={CHAUDES_ONGLETS} graine="courses">
      <div onKeyDown={echap} style={{ display: "contents" }}>{contenu}</div>
    </Coquille>
  );
}
