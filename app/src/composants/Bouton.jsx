/* Icône, bouton, bouton à icône seule, segment (design-system/js/composants.js). */
import { ICONES } from "@ds/js/icones.js";
import { t, siActif } from "./outils.jsx";

/** Une icône au trait ; taille : "petite" (18), "champ" (20), "mini" ou rien (22). Décorative. */
export function Icone({ nom, taille }) {
  const trace = ICONES[nom];
  if (!trace) throw new Error(`Icône inconnue : ${nom}`);
  return <svg className="icone" data-icone={nom} data-taille={taille} viewBox="0 0 24 24" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: trace }} />;
}

/**
 * Principal, secondaire, lien, puce. action / valeur : data-action / data-valeur (repères du HTML).
 * desactive : aria-disabled, le bouton reste atteignable au clavier et ne déclenche rien.
 */
export function Bouton({ libelle, variante = "secondaire", icone, taille, pleine, desactive, enCours, presse, type = "button", action, valeur, onClick, ...autres }) {
  const inactif = desactive || enCours;
  return (
    <button
      type={type}
      className="bouton"
      data-variante={variante}
      data-taille={taille}
      data-largeur={pleine ? "pleine" : undefined}
      data-etat={enCours ? "en-cours" : undefined}
      aria-disabled={inactif ? "true" : undefined}
      aria-pressed={presse !== undefined ? String(!!presse) : undefined}
      data-action={action}
      data-valeur={valeur}
      onClick={inactif ? (type === "submit" ? (e) => e.preventDefault() : undefined) : onClick}
      {...autres}
    >
      {icone ? <Icone nom={icone} taille={taille ? "petite" : undefined} /> : null}
      <span className="bouton-libelle">{t(libelle)}</span>
    </button>
  );
}

/** Bouton rond à icône seule, avec son libellé accessible. */
export function BoutonIcone({ icone, libelle, trait = "contour", petit, desactive, action, valeur, onClick, ...autres }) {
  return (
    <button
      type="button"
      className="bouton"
      data-variante="icone"
      data-trait={trait}
      data-taille={petit ? "petit" : undefined}
      aria-disabled={desactive ? "true" : undefined}
      aria-label={libelle}
      title={libelle}
      data-action={action}
      data-valeur={valeur}
      onClick={siActif(desactive, onClick)}
      {...autres}
    >
      <Icone nom={icone} taille={petit ? "petite" : undefined} />
    </button>
  );
}

/** Deux choix, un actif (le tri de la bibliothèque). */
export function Segment({ libelle, nom, options, actif, onChoisir }) {
  return (
    <div className="segment" role="radiogroup" aria-label={libelle}>
      {options.map((o) => (
        <label className="segment-choix" key={o.valeur}>
          <input className="masque" type="radio" name={nom} value={o.valeur} checked={o.valeur === actif} onChange={() => onChoisir?.(o.valeur)} />
          <span>{t(o.texte)}</span>
        </label>
      ))}
    </div>
  );
}
