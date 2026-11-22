/* Champ (recherche, ajout, nom) et zone des ingrédients (design-system/js/composants.js). */
import { Icone, BoutonIcone } from "./Bouton.jsx";
import { t } from "./outils.jsx";

/**
 * Un champ contrôlé : valeur et onChange(texte). effacer : une croix vide la recherche (onEffacer).
 * erreur : dit quoi faire, sous le champ.
 */
export function Champ({ id, libelle, libelleMasque, icone, valeur = "", indication, erreur, effacer, type = "text", role, onChange, onEffacer, onKeyDown, onBlur, refSaisie, autoFocus }) {
  const idErreur = erreur ? `${id}-erreur` : undefined;
  return (
    <div className="champ" data-etat={erreur ? "erreur" : undefined} role={role}>
      <label className={`champ-libelle${libelleMasque ? " masque" : ""}`} htmlFor={id}>{t(libelle)}</label>
      <div className="champ-boite">
        {icone ? <Icone nom={icone} taille="champ" /> : null}
        <input
          className="champ-saisie" id={id} type={type} value={valeur} placeholder={indication} autoComplete="off"
          aria-invalid={erreur ? "true" : undefined} aria-describedby={idErreur}
          onChange={(e) => onChange?.(e.target.value)} onKeyDown={onKeyDown} onBlur={onBlur} ref={refSaisie} autoFocus={autoFocus}
        />
        {effacer && valeur ? <BoutonIcone icone="fermer" libelle="Effacer la recherche" trait="nu" petit action="effacer" onClick={onEffacer} /> : null}
      </div>
      {erreur ? <p className="champ-erreur" id={idErreur}><Icone nom="erreur" taille="petite" /><span>{t(erreur)}</span></p> : null}
    </div>
  );
}

/** La saisie des ingrédients : un par ligne, sur des filets. texte (contrôlé) ou ingredients. */
export function ZoneIngredients({ id, libelle = "Ingrédients", ingredients = [], texte, lignes = 6, onChange }) {
  const valeur = texte ?? ingredients.join("\n");
  const nombre = texte !== undefined ? texte.split("\n").filter((l) => l.trim()).length : ingredients.length;
  return (
    <div className="champ" data-forme="zone">
      <label className="champ-libelle" htmlFor={id}>{t(libelle)}</label>
      <textarea className="champ-saisie" id={id} rows={Math.max(nombre + 1, lignes)} spellCheck="false" value={valeur} onChange={(e) => onChange?.(e.target.value)} />
    </div>
  );
}
