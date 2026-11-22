/* Les parties : tampon, onglet, personne (design-system/js/composants.js). */
import { hacher } from "@ds/js/pastille.js";
import { dateCourte, enleverTampon } from "@ds/js/formats.js";
import { Icone } from "./Bouton.jsx";
import { Pastille } from "./Pastille.jsx";
import { t, drapeau } from "./outils.jsx";

/**
 * Le tampon : une date (« 12 nov. ») ou « Au menu ». retirer : le libellé de la petite croix
 * qui l'enlève (au survol et au focus) ; onRetirer(valeur).
 */
export function Tampon({ texte, angle = 0, petit, nouveau, retirer, valeur, onRetirer }) {
  const t0 = <span className="tampon" data-angle={((angle % 6) + 6) % 6} data-taille={petit ? "petit" : undefined} data-nouveau={drapeau(nouveau)}>{t(texte)}</span>;
  if (!retirer) return t0;
  return (
    <span className="tampon-groupe">
      {t0}
      <button type="button" className="tampon-retirer" data-action="enlever-tampon" data-valeur={valeur} aria-label={retirer} title={retirer} onClick={() => onRetirer?.(valeur)}>
        <Icone nom="fermer" taille="mini" />
      </button>
    </span>
  );
}

/** Le tampon d'un jour où le plat a été cuisiné ; retirable : sa croix l'enlève. */
export function TamponDate({ date, aujourdhui, angle, petit, nouveau, retirable, onRetirer }) {
  return (
    <Tampon
      texte={dateCourte(date, aujourdhui)} angle={angle ?? hacher(date) % 6} petit={petit} nouveau={nouveau}
      retirer={retirable ? enleverTampon(date, aujourdhui) : undefined} valeur={retirable ? date : undefined} onRetirer={onRetirer}
    />
  );
}

/** L'onglet : une lettre de la boîte, une enseigne (avec son nombre d'articles), « À répartir ». */
export function Onglet({ texte, compte, teinte, forme = "enseigne", actif, role = "titre", id, cle, onClick }) {
  const contenu = <><span className="onglet-texte">{t(texte)}</span>{compte !== undefined ? <span className="onglet-compte">{compte}</span> : null}</>;
  const commun = { className: "onglet", "data-forme": forme, "data-teinte": teinte, id, "data-cle": cle };
  if (role === "tab") {
    return <button type="button" role="tab" data-action="onglet" {...commun} aria-selected={String(!!actif)} tabIndex={actif ? undefined : -1} onClick={onClick}>{contenu}</button>;
  }
  return <h2 {...commun} data-actif={drapeau(actif)}>{contenu}</h2>;
}

/** Les onglets des enseignes au téléphone : une enseigne à la fois. Flèches gauche et droite entre onglets. */
export function Onglets({ libelle = "Enseignes", liste, onChoisir }) {
  const auClavier = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const i = liste.findIndex((o) => o.actif);
    const j = e.key === "Home" ? 0 : e.key === "End" ? liste.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + liste.length) % liste.length;
    e.preventDefault();
    onChoisir?.(liste[j].cle);
    requestAnimationFrame(() => e.currentTarget?.querySelectorAll?.('[role="tab"]')[j]?.focus());
  };
  return (
    <div className="onglets" role="tablist" aria-label={libelle} onKeyDown={auClavier}>
      {liste.map((o) => <Onglet key={o.cle ?? o.texte} {...o} role="tab" onClick={() => onChoisir?.(o.cle)} />)}
    </div>
  );
}

/** Une personne du foyer : un avatar en tache, tiré de son prénom, et son prénom. */
export function Personne({ nom, nomMasque }) {
  return (
    <span className="personne">
      <Pastille ingredients={[`personne ${nom}`]} taille="avatar" />
      <span className={`personne-nom${nomMasque ? " masque" : ""}`}>{t(nom)}</span>
    </span>
  );
}
