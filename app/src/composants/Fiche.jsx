/* La fiche : rangée, posée, posée petite, ouverte, vierge (design-system/js/composants.js).
   Une recette : { id, nom, ingredients, derniere, auMenu, tampons } (regles : pourAffichage). */
import { derniereFois } from "@ds/js/formats.js";
import { Bouton, BoutonIcone } from "./Bouton.jsx";
import { Champ, ZoneIngredients } from "./Champ.jsx";
import { Pastille, Halo } from "./Pastille.jsx";
import { Tampon, TamponDate } from "./Parties.jsx";
import { Message } from "./Etats.jsx";
import { t, useIdentifiant } from "./outils.jsx";

function NomOuvrable({ nom, id, onOuvrir }) {
  return <h3 className="fiche-nom" id={id}><button type="button" className="fiche-ouvrir" data-action="ouvrir" onClick={onOuvrir}>{t(nom)}</button></h3>;
}

/** Dans la bibliothèque (Recettes) et l'historique. */
export function FicheRangee({ recette: r, aujourdhui, tri, avec, meta, ouverte, onOuvrir, onAjouterAuMenu, onRetirerDuMenu }) {
  const ligne = avec ? <>Avec <strong>{t(avec)}</strong></> : t(meta ?? derniereFois(r.derniere, { aujourdhui, tri, auMenu: r.auMenu }));
  return (
    <article className="fiche" data-position="rangee" data-cle={r.id} data-etat={r.auMenu ? "au-menu" : undefined} aria-current={ouverte ? "true" : undefined}>
      <Pastille ingredients={r.ingredients} taille="rangee" />
      <div className="fiche-texte">
        <NomOuvrable nom={r.nom} onOuvrir={onOuvrir} />
        <p className="fiche-meta">{r.auMenu ? <Tampon texte="Au menu" angle={1} petit /> : null}<span>{ligne}</span></p>
      </div>
      {r.auMenu
        ? <BoutonIcone icone="coche" libelle="Retirer du menu" trait="plein" action="retirer-menu" onClick={onRetirerDuMenu} />
        : <BoutonIcone icone="plus" libelle="Ajouter au menu" action="ajouter-menu" onClick={onAjouterAuMenu} />}
    </article>
  );
}

/** Sur la table (Au menu). Petite : un plat cuisiné, tamponné de sa date. */
export function FichePosee({ recette: r, petite, date, aujourdhui, nouveau, ouverte, angle, onOuvrir, onCuisinee, onEnleverTampon }) {
  if (petite) {
    return (
      <article className="fiche" data-position="posee" data-taille="petite" data-etat="cuisinee" data-cle={r.id} aria-current={ouverte ? "true" : undefined}>
        <Pastille ingredients={r.ingredients} taille="petite" />
        <div className="fiche-texte">
          <NomOuvrable nom={r.nom} onOuvrir={onOuvrir} />
          <TamponDate date={date} aujourdhui={aujourdhui} angle={angle} nouveau={nouveau} retirable onRetirer={onEnleverTampon} />
        </div>
      </article>
    );
  }
  return (
    <article className="fiche" data-position="posee" data-cle={r.id} aria-current={ouverte ? "true" : undefined}>
      <div className="fiche-tete">
        <Pastille ingredients={r.ingredients} taille="posee" />
        <BoutonIcone icone="tampon" libelle={`Cuisinée : ${r.nom}`} action="cuisinee" onClick={onCuisinee} />
      </div>
      <NomOuvrable nom={r.nom} onOuvrir={onOuvrir} />
    </article>
  );
}

/** Une ligne d'ingrédient : un nom sur son filet, sans action. garde : déjà au garde-manger, surligné au vert. */
export function LigneIngredient({ nom, garde }) {
  if (!garde) return <li className="ligne" data-variante="ingredient">{t(nom)}</li>;
  return <li className="ligne" data-variante="ingredient" data-garde=""><span className="ligne-mot">{t(nom)}<span className="masque">, au garde-manger</span></span></li>;
}

function ActionsMenu({ statut, onAjouterAuMenu, onCuisinee, onRetirerDuMenu }) {
  /* « cuite » (parmi les derniers plats cuisinés) : comme « hors » ; le tampon s'enlève par sa croix */
  if (statut === "hors" || statut === "cuite") return <Bouton libelle="Ajouter au menu" variante="principal" icone="plus" pleine action="ajouter-menu" onClick={onAjouterAuMenu} />;
  return (
    <div className="fiche-boutons">
      <Bouton libelle="Cuisinée" variante="principal" icone="tampon" action="cuisinee" onClick={onCuisinee} />
      <Bouton libelle="Retirer du menu" action="retirer-menu" onClick={onRetirerDuMenu} />
    </div>
  );
}

/** La recette en main : plein écran au téléphone, à côté de la liste à l'ordinateur.
    confirmation : une confirmation en place (élément), sous la barre. */
export function FicheOuverte({ recette: r, statut = "menu", aujourdhui, maxTampons = 6, nouveau, confirmation, halo = true, mouvement, refTitre, garde = [],
  onFermer, onModifier, onSupprimer, onAjouterAuMenu, onCuisinee, onRetirerDuMenu, onEnleverTampon }) {
  const idNom = useIdentifiant("recette");
  const tampons = (r.tampons || []).slice(0, maxTampons);
  return (
    <article className="fiche" data-position="ouverte" data-cle={r.id} aria-labelledby={idNom} data-mouvement={mouvement}>
      {halo ? <Halo ingredients={r.ingredients} /> : null}
      <div className="fiche-barre">
        <span data-seulement="telephone"><BoutonIcone icone="retour" libelle="Retour" trait="nu" action="fermer" onClick={onFermer} /></span>
        <span data-seulement="ordinateur"><BoutonIcone icone="fermer" libelle="Fermer" trait="nu" action="fermer" onClick={onFermer} /></span>
        <span className="fiche-outils">
          <BoutonIcone icone="crayon" libelle="Modifier" trait="nu" action="modifier" onClick={onModifier} />
          <BoutonIcone icone="corbeille" libelle="Supprimer" trait="nu" action="supprimer" onClick={onSupprimer} />
        </span>
      </div>
      {confirmation ? <div className="fiche-confirmation">{confirmation}</div> : null}
      <header className="fiche-entete">
        <Pastille ingredients={r.ingredients} taille="ouverte" />
        <h1 className="fiche-titre" id={idNom} tabIndex={refTitre ? -1 : undefined} ref={refTitre}>{t(r.nom)}</h1>
      </header>
      <ul className="fiche-ingredients" role="list" aria-label="Ingrédients">{r.ingredients.map((nom, i) => <LigneIngredient key={i} nom={nom} garde={garde.includes(nom)} />)}</ul>
      {tampons.length ? (
        <section className="fiche-cuisinee" aria-label="Cuisinée">
          <h2 className="etiquette">Cuisinée</h2>
          <div className="fiche-tampons">
            {tampons.map((date, i) => <TamponDate key={`${date}-${i}`} date={date} aujourdhui={aujourdhui} angle={i} nouveau={nouveau && i === 0} retirable onRetirer={onEnleverTampon} />)}
          </div>
        </section>
      ) : null}
      <div className="fiche-actions"><ActionsMenu statut={statut} onAjouterAuMenu={onAjouterAuMenu} onCuisinee={onCuisinee} onRetirerDuMenu={onRetirerDuMenu} /></div>
    </article>
  );
}

/**
 * La saisie d'une recette, ou sa modification (titre « Modifier la recette »).
 * nom et texte sont contrôlés (onNom, onTexte) ; ingredients sert quand texte est absent.
 * etat : "vierge" | "saisie" | "en-cours" | "echec". avertissement : la recette a changé ailleurs.
 */
export function FicheVierge({ titre = "Ajouter une recette", nom = "", ingredients = [], texte, erreurNom, etat = "saisie", cle, id: idFixe, avertissement,
  onNom, onTexte, onAnnuler, onEnregistrer }) {
  const idAuto = useIdentifiant("saisie");
  const id = idFixe ?? idAuto;
  const vierge = !nom && !(texte !== undefined ? texte.trim() : ingredients.length);
  const enregistrer = etat === "en-cours"
    ? <Bouton libelle="Enregistrement…" variante="principal" enCours pleine />
    : <Bouton libelle={etat === "echec" ? "Réessayer" : "Enregistrer"} variante="principal" desactive={vierge} pleine type="submit" action="enregistrer" />;
  return (
    <form className="fiche" data-position="vierge" data-cle={cle} noValidate aria-labelledby={`${id}-titre`}
      onSubmit={(e) => { e.preventDefault(); if (etat !== "en-cours" && !vierge) onEnregistrer?.(); }}>
      <div className="fiche-barre">
        <Bouton libelle="Annuler" variante="lien" action="annuler" onClick={onAnnuler} />
        <h1 className="fiche-barre-titre" id={`${id}-titre`}>{t(titre)}</h1>
      </div>
      {avertissement ? <div className="fiche-confirmation"><Message ton="avertissement" texte={avertissement} /></div> : null}
      <div className="fiche-saisie">
        <Champ id={`${id}-nom`} libelle="Nom" valeur={nom} erreur={erreurNom} onChange={onNom} />
        <ZoneIngredients id={`${id}-ingredients`} ingredients={ingredients} texte={texte} onChange={onTexte} />
      </div>
      <div className="fiche-actions">
        {etat === "echec" ? <Message ton="erreur" texte="La recette n'a pas été enregistrée. Merci de réessayer." /> : null}
        {enregistrer}
      </div>
    </form>
  );
}
