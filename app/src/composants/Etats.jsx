/* Navigation, index A–Z et états communs : message, confirmation en place, vide, chargement
   (design-system/js/composants.js). */
import { useEffect, useRef } from "react";
import { PAGES } from "@ds/js/composants.js";
import { Icone, Bouton } from "./Bouton.jsx";
import { t, useIdentifiant } from "./outils.jsx";

/**
 * Onglets en bas au téléphone, barre fine en haut à l'ordinateur.
 * adresse(cle) : l'adresse de chaque page ; Lien : le composant de lien (wouter), <a> par défaut.
 */
export function Navigation({ active, adresse = (cle) => `#${cle}`, Lien = "a" }) {
  return (
    <nav className="navigation" aria-label="Pages">
      <span className="navigation-marque">Veggie Planner</span>
      <ul className="navigation-liste" role="list">
        {PAGES.map(([cle, nom]) => (
          <li key={cle}>
            <Lien className="navigation-lien" href={adresse(cle)} aria-current={cle === active ? "page" : undefined}>
              <Icone nom={cle} /><span>{t(nom)}</span>
            </Lien>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** L'index A–Z du téléphone : les lettres sans recette restent pâles et inactives. onAller(lettre). */
export function IndexAZ({ lettres, onAller }) {
  return (
    <nav className="index-az" aria-label="Aller à la lettre">
      {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => lettres.includes(l)
        ? <a key={l} className="index-az-lettre" href={`#lettre-${l}`} onClick={onAller ? (e) => { e.preventDefault(); onAller(l); } : undefined}>{l}</a>
        : <span key={l} className="index-az-lettre" aria-disabled="true">{l}</span>)}
    </nav>
  );
}

/** Un message : erreur, avertissement, confirmation brève. Jamais par la couleur seule. */
export function Message({ ton, texte, action, mouvement }) {
  return (
    <div className="message" data-ton={ton} role={ton === "confirmation" ? "status" : "alert"} data-mouvement={mouvement}>
      <Icone nom={ton} />
      <p className="message-texte">{t(texte)}</p>
      {action ? <span className="message-action">{action}</span> : null}
    </div>
  );
}

/**
 * La confirmation en place : à l'endroit du bouton touché, sans boîte par-dessus.
 * Le focus va sur la phrase à l'ouverture ; Échap ou « Garder » referment (onGarder).
 */
export function Confirmation({ phrase, oui, non = "Garder", cle, onConfirmer, onGarder, focus = true }) {
  const id = useIdentifiant("confirmation");
  const ref = useRef(null);
  useEffect(() => { if (focus) ref.current?.focus(); }, [focus]);
  return (
    <div className="confirmation" role="group" data-cle={cle} aria-labelledby={id} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onGarder?.(); } }}>
      <p className="confirmation-phrase" id={id} tabIndex={-1} ref={ref}>{t(phrase)}</p>
      <div className="confirmation-boutons">
        <Bouton libelle={oui} variante="principal" action="confirmer" onClick={onConfirmer} />
        <Bouton libelle={non} action="garder" onClick={onGarder} />
      </div>
    </div>
  );
}

/** Un écran vide : une ligne et une action. */
export function Vide({ texte, actions }) {
  return <div className="vide"><p className="vide-texte">{t(texte)}</p>{actions}</div>;
}

/** Le chargement : la forme des fiches, sans animation tournante. */
export function Squelette({ rangees = 4 }) {
  return (
    <div className="squelette" aria-busy="true">
      <span className="masque" role="status">Chargement</span>
      <span className="squelette-titre" /><span className="squelette-compte" />
      <span className="squelette-pile">
        {Array.from({ length: rangees }, (_, i) => <span key={i} className="squelette-rangee"><span className="squelette-pastille" /><span className="squelette-lignes"><span /><span /></span></span>)}
      </span>
    </div>
  );
}
