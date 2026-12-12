/* La feuille et ses lignes (design-system/js/composants.js). */
import { useState } from "react";
import { hacher, tirage } from "@ds/js/pastille.js";
import { Bouton, BoutonIcone, Icone } from "./Bouton.jsx";
import { Onglet } from "./Parties.jsx";
import { t, drapeau, useIdentifiant } from "./outils.jsx";

/**
 * Une feuille de lignes : une enseigne, une section du Foyer, « À répartir ».
 * onglet : { texte, compte, teinte, forme } porte le titre ; children : les lignes.
 * Les autres props (onDragOver, onDrop…) vont sur la section.
 */
export function Feuille({ titre, compte, onglet, children, pointilles, cible, cle, ...autres }) {
  const id = useIdentifiant("feuille");
  const tete = titre ? <h2 className="feuille-titre" id={id}>{t(titre)}</h2> : null;
  return (
    <section className="feuille" data-cle={cle} data-forme={pointilles ? "pointilles" : undefined} data-etat={cible ? "cible" : undefined} aria-labelledby={id} {...autres}>
      {onglet ? <Onglet {...onglet} id={id} /> : null}
      <div className="feuille-papier">
        {tete || compte ? <header className="feuille-tete">{tete}{compte ? <span className="feuille-compte">{t(compte)}</span> : null}</header> : null}
        <ul className="feuille-lignes" role="list">{children}</ul>
      </div>
    </section>
  );
}

/** Le trait qui barre : tracé à la main, un peu différent d'un article à l'autre. */
export function Trait({ graine }) {
  const g = tirage(hacher(`trait|${graine}`));
  const j = (a) => (g() * 2 - 1) * a;
  const y0 = 6.3 + j(0.7), y1 = 3.9 + j(0.7);
  const f = (n) => n.toFixed(1);
  const d = `M0 ${f(y0)} C${f(30 + j(8))} ${f(y0 - 0.8 + j(1))} ${f(70 + j(8))} ${f(y1 + 0.8 + j(1))} 100 ${f(y1)}`;
  return <svg className="ligne-trait" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="1" d={d} /></svg>;
}

/**
 * Un article de la liste de courses : toute la ligne se touche (une case à cocher pour les
 * lecteurs d'écran). onPrendre(pris). poignee : glisser vers une autre enseigne (ordinateur).
 */
export function LigneArticle({ id, nom, pris, basique, poignee, etat, droite, nombre, cle, onPrendre, onDragStart, onDragEnd }) {
  const plusieurs = nombre >= 2;
  return (
    <li className="ligne" data-variante="article" data-cle={cle} data-basique={drapeau(basique)} data-etat={etat}>
      {poignee ? (
        <button type="button" className="ligne-poignee" data-action="deplacer" draggable="true" aria-label={`Déplacer ${nom}`} title={`Déplacer ${nom}`} onDragStart={onDragStart} onDragEnd={onDragEnd}>
          <Icone nom="poignee" taille="petite" />
        </button>
      ) : null}
      <label className="ligne-cible" htmlFor={id}>
        <input className="masque" type="checkbox" id={id} checked={!!pris} onChange={(e) => onPrendre?.(e.target.checked)} />
        <span className="ligne-mot">{t(nom)}{basique ? <span className="masque">, basique</span> : null}{plusieurs ? <span className="masque">, pour {nombre} plats</span> : null}<Trait graine={nom} /></span>
        {plusieurs ? <span className="ligne-nombre" aria-hidden="true">(x{nombre})</span> : null}
      </label>
      {droite ? <span className="ligne-droite">{droite}</span> : null}
    </li>
  );
}

/** Une entrée du Foyer : un produit basique, du garde-manger, une enseigne. */
export function LigneEntree({ nom, meta, action = "retirer", poignee, cle, etat, onRetirer, onModifier, onDragStart, onDragEnd }) {
  const b = action === "aucune" ? null : action === "modifier"
    ? <BoutonIcone icone="crayon" libelle={`Modifier ${nom}`} trait="nu" petit action="modifier" onClick={onModifier} />
    : <BoutonIcone icone="fermer" libelle={`Retirer ${nom}`} trait="nu" petit action="retirer" onClick={onRetirer} />;
  return (
    <li className="ligne" data-variante="entree" data-cle={cle} data-etat={etat}>
      {poignee ? <button type="button" className="ligne-poignee" data-action="deplacer" draggable="true" aria-label={`Déplacer ${nom}`} onDragStart={onDragStart} onDragEnd={onDragEnd}><Icone nom="poignee" taille="petite" /></button> : null}
      <span className="ligne-mot">{t(nom)}</span>
      {meta ? <span className="ligne-meta">{t(meta)}</span> : null}
      {b ? <span className="ligne-droite">{b}</span> : null}
    </li>
  );
}

/** La dernière ligne d'une feuille : un champ sur le filet. Entrée ajoute (onAjouter(texte)) et vide le champ. */
export function LigneAjout({ id, indication, valeur, cle, onAjouter }) {
  const [texte, setTexte] = useState(valeur ?? "");
  const ajouter = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (!texte.trim()) return;
    onAjouter?.(texte);
    setTexte("");
  };
  return (
    <li className="ligne" data-variante="ajout" data-cle={cle}>
      <label className="masque" htmlFor={id}>{t(indication)}</label>
      <Icone nom="plus" taille="petite" />
      <input className="ligne-saisie" id={id} type="text" value={texte} placeholder={indication} autoComplete="off" enterKeyHint="done" onChange={(e) => setTexte(e.target.value)} onKeyDown={ajouter} />
    </li>
  );
}

/** « Choisir l'enseigne » ouvert en place, sous l'article. enseignes : [{ cle, nom }] ; onChoisir(cle). */
export function ChoixEnseigne({ article, enseignes, onChoisir }) {
  return (
    <li className="ligne-choix" role="group" aria-label={`Enseigne pour ${article}`}>
      {enseignes.map((e) => typeof e === "string"
        ? <Bouton key={e} libelle={e} variante="puce" />
        : <Bouton key={e.cle} libelle={e.nom} variante="puce" action="choisir-enseigne" valeur={e.cle} onClick={() => onChoisir?.(e.cle)} />)}
    </li>
  );
}
