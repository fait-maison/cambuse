/* ==========================================================================
   Foyer : ce qui appartient au foyer et bouge peu (specs/pages.md) : les
   produits basiques, le garde-manger, les enseignes et ce qu'on y achète,
   les personnes du foyer (déclarées dans foyers.yaml) et « Se déconnecter ».
   ========================================================================== */
import { useState } from "react";
import * as F from "@ds/js/formats.js";
import { encresEcran } from "@ds/js/pastille.js";
import { Bouton, BoutonIcone, Champ, Confirmation, Feuille, LigneEntree, LigneAjout, Personne } from "../composants/index.js";
import { useFoyer } from "../etat/FoyerProvider.jsx";
import { gardeDu } from "../../../regles/index.js";
import { Coquille } from "../coquille/Coquille.jsx";
import { useOrdinateur } from "../coquille/outils.js";

/** La phrase qui confirme la suppression d'une enseigne. */
function phraseSupprimer(x) {
  const n = x.produits.length, de = /^[aeiouyàâéèêëîïôöùûüœh]/i.test(x.nom) ? "d'" : "de ";
  if (n === 0) return `${x.nom} quitte les enseignes ; aucun produit n'y est rattaché.`;
  if (n === 1) return `Le produit ${de}${x.nom} repasse « À répartir ».`;
  return `Les ${n} produits ${de}${x.nom} repassent « À répartir ».`;
}

/** Une enseigne ouverte en place : son nom, ce qu'on y achète, son rang, la supprimer. */
function EditionEnseigne({ x, faire, onFermer }) {
  const [nom, setNom] = useState(x.nom);
  const [confirmer, setConfirmer] = useState(false);
  const renommer = () => { if (nom.trim() && nom.trim() !== x.nom) faire("renommer-enseigne", { enseigne: x.id, nom }); else setNom(x.nom); };
  return (
    <li className="app-edition-enseigne" data-cle={x.id}>
      <Champ id={`ens-nom-${x.id}`} libelle="Nom" valeur={nom} onChange={setNom} autoFocus
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } if (e.key === "Escape") { setNom(x.nom); onFermer(); } }}
        onBlur={renommer} />
      <div className="app-pile">
        <p className="etiquette">Ce qu'on y achète</p>
        <Feuille cle={`produits-${x.id}`}>
          {x.produits.map((p) => <LigneEntree key={p} nom={p} cle={p} onRetirer={() => faire("retirer-produit", { enseigne: x.id, nom: p })} />)}
          <LigneAjout id={`ajout-produit-${x.id}`} cle={x.id} indication="Ajouter un produit" onAjouter={(v) => faire("ajouter-produit", { enseigne: x.id, nom: v })} />
        </Feuille>
      </div>
      <div className="app-rang">
        <BoutonIcone icone="monter" libelle="Monter" action="monter" valeur={x.id} onClick={() => faire("deplacer-enseigne", { enseigne: x.id, sens: -1 })} />
        <BoutonIcone icone="descendre" libelle="Descendre" action="descendre" valeur={x.id} onClick={() => faire("deplacer-enseigne", { enseigne: x.id, sens: 1 })} />
        <span className="app-espace" />
        {confirmer ? null : <Bouton libelle="Supprimer l'enseigne" variante="lien" action="enseigne-supprimer" valeur={x.id} onClick={() => setConfirmer(true)} />}
      </div>
      {confirmer
        ? <Confirmation phrase={phraseSupprimer(x)} oui="Supprimer l'enseigne" cle="enseigne"
            onConfirmer={() => { faire("supprimer-enseigne", { enseigne: x.id }); onFermer(); }}
            onGarder={() => { setConfirmer(false); requestAnimationFrame(() => document.querySelector(`[data-action="enseigne-supprimer"][data-valeur="${CSS.escape(x.id)}"]`)?.focus()); }} />
        : <Bouton libelle="Fermer" action="enseigne-fermer" onClick={onFermer} />}
    </li>
  );
}

export function Foyer() {
  const { etat, faire, moi, deconnexion } = useFoyer();
  const ordinateur = useOrdinateur();
  const [edition, setEdition] = useState(null);
  const [glisse, setGlisse] = useState(null); /* { id, apres, parti } : l'enseigne qu'on glisse et où elle irait */
  const [glisseGarde, setGlisseGarde] = useState(null); /* { nom, depuis, parti } : le produit du garde-manger qu'on glisse */
  const [cibleGarde, setCibleGarde] = useState(null);

  const basiques = (
    <Feuille cle="basiques" titre="Produits basiques" compte={String(etat.basiques.length)}>
      {etat.basiques.map((b) => <LigneEntree key={b} nom={b} cle={b} onRetirer={() => faire("retirer-basique", { nom: b })} />)}
      <LigneAjout id="ajout-basique" cle="basiques" indication="Ajouter un produit basique" onAjouter={(v) => faire("ajouter-basique", { nom: v })} />
    </Feuille>
  );
  /* Le garde-manger en deux rayons côte à côte, sec et frais : le même comportement, rangé en deux.
     Saisir dans l'autre rayon un produit déjà au garde-manger l'y déplace ; à l'ordinateur, on l'y glisse
     aussi par sa poignée (la feuille d'arrivée se marque d'un contour). */
  const versRayon = (r) => ({
    cible: glisseGarde && glisseGarde.depuis !== r && cibleGarde === r,
    onDragOver: (e) => {
      if (!glisseGarde || glisseGarde.depuis === r) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (cibleGarde !== r) setCibleGarde(r);
    },
    onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget) && cibleGarde === r) setCibleGarde(null); },
    onDrop: (e) => {
      if (!glisseGarde || glisseGarde.depuis === r) return;
      e.preventDefault();
      faire("ajouter-garde", { nom: glisseGarde.nom, rayon: r });
      setGlisseGarde(null); setCibleGarde(null);
    },
  });
  const rayon = (r, titre) => (
    <Feuille cle={`garde-${r}`} titre={titre} compte={String(gardeDu(etat, r).length)} {...versRayon(r)}>
      {gardeDu(etat, r).map((g) => (
        <LigneEntree key={g.nom} nom={g.nom} cle={g.nom} onRetirer={() => faire("retirer-garde", { nom: g.nom })}
          poignee={ordinateur} etat={glisseGarde?.nom === g.nom && glisseGarde.parti ? "trou" : undefined}
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", g.nom);
            const li = e.currentTarget.closest("li");
            if (li) e.dataTransfer.setDragImage(li, 24, 24);
            setGlisseGarde({ nom: g.nom, depuis: r });
            requestAnimationFrame(() => setGlisseGarde((x) => (x ? { ...x, parti: true } : x)));
          }}
          onDragEnd={() => { setGlisseGarde(null); setCibleGarde(null); }} />
      ))}
      <LigneAjout id={`ajout-garde-${r}`} cle={`garde-${r}`} indication={`Ajouter au ${r}`} onAjouter={(v) => faire("ajouter-garde", { nom: v, rayon: r })} />
    </Feuille>
  );
  const garde = (
    <section className="app-groupe app-garde-manger" aria-labelledby="titre-garde">
      <h2 className="etiquette app-garde-titre" id="titre-garde">Garde-manger</h2>
      <div className="app-rayons">{rayon("sec", "Sec")}{rayon("frais", "Frais")}</div>
    </section>
  );
  const fermerEdition = (id) => { setEdition(null); requestAnimationFrame(() => document.querySelector(`li[data-cle="${CSS.escape(id)}"] [data-action="modifier"]`)?.focus()); };

  /* À l'ordinateur, l'ordre de parcours se change en glissant une enseigne par sa poignée : la liste
     se réordonne sous la main, l'enseigne se pose au lâcher. Au téléphone (et au clavier),
     « Monter » et « Descendre » dans l'enseigne ouverte. Courses suit cet ordre. */
  const ordre = etat.enseignes.map((x) => x.id);
  const affichees = (() => {
    if (!glisse) return etat.enseignes;
    const reste = etat.enseignes.filter((x) => x.id !== glisse.id);
    const i = glisse.apres ? reste.findIndex((x) => x.id === glisse.apres) + 1 : 0;
    return [...reste.slice(0, i), etat.enseignes.find((x) => x.id === glisse.id), ...reste.slice(i)].filter(Boolean);
  })();
  const survoler = (e) => {
    if (!glisse) return;
    const li = e.target.closest?.("li[data-cle]");
    if (!li || !ordre.includes(li.dataset.cle)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (li.dataset.cle === glisse.id) return;
    const r = li.getBoundingClientRect();
    const dessous = e.clientY > r.top + r.height / 2;
    const reste = affichees.filter((x) => x.id !== glisse.id).map((x) => x.id);
    const i = reste.indexOf(li.dataset.cle);
    const apres = dessous ? li.dataset.cle : (reste[i - 1] ?? null);
    if (apres !== glisse.apres) setGlisse({ ...glisse, apres });
  };
  const poser = (e) => {
    if (!glisse) return;
    e.preventDefault();
    const avant = ordre.indexOf(glisse.id) > 0 ? ordre[ordre.indexOf(glisse.id) - 1] : null;
    if (glisse.apres !== avant) faire("placer-enseigne", { enseigne: glisse.id, ...(glisse.apres ? { apres: glisse.apres } : {}) });
    setGlisse(null);
  };

  const enseignes = (
    <Feuille cle="enseignes" titre="Enseignes" compte={String(etat.enseignes.length)} onDragOver={survoler} onDrop={poser}>
      {affichees.map((x) => (edition === x.id
        ? <EditionEnseigne key={x.id} x={x} faire={faire} onFermer={() => fermerEdition(x.id)} />
        : <LigneEntree key={x.id} nom={x.nom} cle={x.id} meta={F.nombreProduits(x.produits.length)} action="modifier" onModifier={() => setEdition(x.id)}
            poignee={ordinateur && etat.enseignes.length > 1} etat={glisse?.id === x.id && glisse.parti ? "trou" : undefined}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", x.nom);
              const li = e.currentTarget.closest("li");
              if (li) e.dataTransfer.setDragImage(li, 24, 24);
              const i = ordre.indexOf(x.id);
              setGlisse({ id: x.id, apres: i > 0 ? ordre[i - 1] : null });
              requestAnimationFrame(() => setGlisse((g) => (g ? { ...g, parti: true } : g)));
            }}
            onDragEnd={() => setGlisse(null)} />))}
      <LigneAjout id="ajout-enseigne" cle="enseignes" indication="Ajouter une enseigne" onAjouter={(v) => faire("ajouter-enseigne", { nom: v })} />
    </Feuille>
  );

  /* Les personnes du foyer (pas de nom de foyer : elles suffisent) ; se déconnecter */
  const personnes = (
    <div className="app-personnes" role="group" aria-label="Personnes du foyer">
      {(moi?.foyer.personnes ?? []).map((p) => <Personne key={p.identifiant} nom={p.prenom} />)}
      {deconnexion ? <BoutonIcone icone="sortie" libelle="Se déconnecter" trait="nu" action="deconnecter" onClick={() => { window.location.href = deconnexion; }} /> : null}
    </div>
  );

  if (ordinateur) {
    /* À l'ordinateur, les personnes en haut à droite, sur la table unie : les taches passent à mi-hauteur.
       Les quatre feuilles sur une même ligne : basiques, sec, frais, enseignes. */
    return (
      <Coquille titre="Foyer" encres={encresEcran("foyer")} lieux={["droite", "bas"]} graine="foyer">
        <header className="app-entete"><div className="app-titre"><h1 className="titre-ecran">Foyer</h1></div>{personnes}</header>
        <div className="app-foyer">{basiques}{garde}{enseignes}</div>
      </Coquille>
    );
  }
  return (
    <Coquille titre="Foyer" encres={encresEcran("foyer")} graine="foyer">
      <header className="app-entete"><div className="app-titre"><h1 className="titre-ecran">Foyer</h1>{personnes}</div></header>
      <div className="app-pile app-pile-large">{basiques}{garde}{enseignes}</div>
    </Coquille>
  );
}
