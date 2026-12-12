// @vitest-environment happy-dom
/* Le test d'équivalence (specs/composants.md) : chaque composant React produit le HTML
   de sa fonction dans design-system/js/composants.js. Les deux HTML sont analysés dans un
   DOM, les identifiants générés remplacés par des marqueurs, puis comparés nœud à nœud. */
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as C from "@ds/js/composants.js";
import * as R from "./index.js";

const AUJ = "2026-11-20";
const BOURG = { id: "r1", nom: "bourguignon aux champignons et lentilles", ingredients: ["lentilles vertes", "champignons de paris", "oignon", "ail", "carottes"], derniere: "2026-11-12", auMenu: false, tampons: ["2026-11-12", "2026-10-02", "2025-07-13"] };
const DAL = { id: "r2", nom: "dal de lentilles corail", ingredients: ["lentilles corail", "lait de coco"], derniere: null, auMenu: true, tampons: [] };

function normaliser(html) {
  const modele = document.createElement("template");
  modele.innerHTML = html;
  const racine = modele.content;
  const marcher = (n) => {
    for (const enfant of [...n.childNodes]) {
      if (enfant.nodeType === 3 && !enfant.textContent.trim()) enfant.remove();
      else if (enfant.nodeType === 8) enfant.remove();
      else marcher(enfant);
    }
  };
  marcher(racine);
  const marqueurs = new Map();
  for (const el of racine.querySelectorAll("[id]")) if (!marqueurs.has(el.id)) marqueurs.set(el.id, `ID${marqueurs.size}`);
  const remplacer = (v) => v.split(/\s+/).map((x) => marqueurs.get(x) ?? x).join(" ");
  for (const el of racine.querySelectorAll("*")) {
    for (const a of [...el.attributes]) {
      let v = a.value;
      if (["id", "for", "aria-labelledby", "aria-describedby"].includes(a.name)) v = remplacer(v);
      if (a.name === "filter") v = v.replace(/url\(#([^)]+)\)/, (_, id) => `url(#${marqueurs.get(id) ?? id})`);
      if (a.name === "style") v = v.replace(/\s+/g, "").replace(/;$/, "");
      if (v !== a.value) el.setAttribute(a.name, v);
    }
  }
  return racine;
}

function comparer(element, attendu) {
  const html = renderToStaticMarkup(element);
  const a = normaliser(html), b = normaliser(attendu);
  if (!a.isEqualNode(b)) {
    const serialiser = (f) => [...f.childNodes].map((n) => n.outerHTML ?? n.textContent).join("");
    expect(serialiser(a), "HTML React (en haut) contre HTML du design system").toBe(serialiser(b));
  }
}

const CAS = {
  "bouton, toutes variantes": [
    [<R.Bouton libelle="Ajouter au menu" variante="principal" icone="plus" pleine action="ajouter-menu" />, C.bouton({ libelle: "Ajouter au menu", variante: "principal", icone: "plus", pleine: true, attributs: 'data-action="ajouter-menu"' })],
    [<R.Bouton libelle="Retirer les articles pris" taille="petit" desactive />, C.bouton({ libelle: "Retirer les articles pris", taille: "petit", desactive: true })],
    [<R.Bouton libelle="Enregistrement…" variante="principal" enCours pleine />, C.bouton({ libelle: "Enregistrement…", variante: "principal", enCours: true, pleine: true })],
    [<R.Bouton libelle="Biocoop" variante="puce" presse={false} />, C.bouton({ libelle: "Biocoop", variante: "puce", presse: false })],
    [<R.Bouton libelle="Tout l'historique : voir" variante="lien" type="submit" />, C.bouton({ libelle: "Tout l'historique : voir", variante: "lien", type: "submit" })],
    [<R.Bouton libelle="Choisir" taille="mini" icone="plus" />, C.bouton({ libelle: "Choisir", taille: "mini", icone: "plus" })],
  ],
  "bouton à icône et segment": [
    [<R.BoutonIcone icone="plus" libelle="Ajouter au menu" action="ajouter-menu" />, C.boutonIcone({ icone: "plus", libelle: "Ajouter au menu", attributs: 'data-action="ajouter-menu"' })],
    [<R.BoutonIcone icone="fermer" libelle="Retirer lait" trait="nu" petit desactive />, C.boutonIcone({ icone: "fermer", libelle: "Retirer lait", trait: "nu", petit: true, desactive: true })],
    [<R.Segment libelle="Trier" nom="tri" actif="az" options={[{ valeur: "az", texte: "A à Z" }, { valeur: "date", texte: "Dernière fois cuisinée" }]} />,
      C.segment({ libelle: "Trier", nom: "tri", actif: "az", options: [{ valeur: "az", texte: "A à Z" }, { valeur: "date", texte: "Dernière fois cuisinée" }] })],
  ],
  champs: [
    [<R.Champ id="recherche" libelle="Chercher une recette" libelleMasque icone="recherche" indication="Nom ou ingrédient" valeur="lentilles" effacer role="search" />,
      C.champ({ id: "recherche", libelle: "Chercher une recette", libelleMasque: true, icone: "recherche", indication: "Nom ou ingrédient", valeur: "lentilles", effacer: true, role: "search" })],
    [<R.Champ id="nom" libelle="Nom" erreur="La recette a besoin d'un nom." />, C.champ({ id: "nom", libelle: "Nom", erreur: "La recette a besoin d'un nom." })],
    [<R.ZoneIngredients id="z" ingredients={["lentilles corail", "lait de coco"]} />, C.zoneIngredients({ id: "z", ingredients: ["lentilles corail", "lait de coco"] })],
    [<R.ZoneIngredients id="z" ingredients={Array.from({ length: 8 }, (_, i) => `i${i}`)} />, C.zoneIngredients({ id: "z", ingredients: Array.from({ length: 8 }, (_, i) => `i${i}`) })],
  ],
  "pastille, halo, ambiance": [
    [<R.Pastille ingredients={BOURG.ingredients} />, C.pastille({ ingredients: BOURG.ingredients })],
    [<R.Pastille ingredients={[]} taille="ouverte" />, C.pastille({ ingredients: [], taille: "ouverte" })],
    [<R.Halo ingredients={BOURG.ingredients} />, C.halo({ ingredients: BOURG.ingredients })],
    [<R.Ambiance encres={["orange", "jaune", "rose"]} lieu="bas" graine="recettes-bas" />, C.ambiance({ encres: ["orange", "jaune", "rose"], lieu: "bas", graine: "recettes-bas" })],
    [<R.Ambiance encres={["rouge", "jaune", "rose"]} />, C.ambiance({ encres: ["rouge", "jaune", "rose"] })],
  ],
  "tampon, onglet, personne": [
    [<R.Tampon texte="Au menu" angle={1} petit />, C.tampon({ texte: "Au menu", angle: 1, petit: true })],
    [<R.Tampon texte="12 nov." angle={7} nouveau retirer="Enlever le tampon du 12 nov." valeur="2026-11-12" />, C.tampon({ texte: "12 nov.", angle: 7, nouveau: true, retirer: "Enlever le tampon du 12 nov.", valeur: "2026-11-12" })],
    [<R.TamponDate date="2025-07-13" aujourdhui={AUJ} retirable />, C.tamponDate({ date: "2025-07-13", aujourdhui: AUJ, retirable: true })],
    [<R.TamponDate date="2026-11-02" aujourdhui={AUJ} angle={2} petit />, C.tamponDate({ date: "2026-11-02", aujourdhui: AUJ, angle: 2, petit: true })],
    [<R.Onglet texte="B" forme="lettre" teinte={2} id="lettre-B" />, C.onglet({ texte: "B", forme: "lettre", teinte: 2, id: "lettre-B" })],
    [<R.Onglet texte="Biocoop" compte={4} teinte={5} actif cle="bio" />, C.onglet({ texte: "Biocoop", compte: 4, teinte: 5, actif: true, cle: "bio" })],
    [<R.Onglets liste={[{ texte: "Biocoop", compte: 3, teinte: 1, actif: true, cle: "bio" }, { texte: "À répartir", compte: 2, forme: "repartir", cle: "repartir" }]} />,
      C.onglets({ liste: [{ texte: "Biocoop", compte: 3, teinte: 1, actif: true, cle: "bio" }, { texte: "À répartir", compte: 2, forme: "repartir", cle: "repartir" }] })],
    [<R.Personne nom="Alex" />, C.personne({ nom: "Alex" })],
    [<R.Personne nom="Sam" nomMasque />, C.personne({ nom: "Sam", nomMasque: true })],
  ],
  "fiche rangée et posée": [
    [<R.FicheRangee recette={BOURG} aujourdhui={AUJ} />, C.ficheRangee({ recette: BOURG, aujourdhui: AUJ })],
    [<R.FicheRangee recette={BOURG} aujourdhui={AUJ} tri ouverte />, C.ficheRangee({ recette: BOURG, aujourdhui: AUJ, tri: true, ouverte: true })],
    [<R.FicheRangee recette={DAL} aujourdhui={AUJ} avec="lait de coco" />, C.ficheRangee({ recette: DAL, aujourdhui: AUJ, avec: "lait de coco" })],
    [<R.FicheRangee recette={DAL} meta="Cuisinée le 12 oct." />, C.ficheRangee({ recette: DAL, meta: "Cuisinée le 12 oct." })],
    [<R.FichePosee recette={BOURG} />, C.fichePosee({ recette: BOURG })],
    [<R.FichePosee recette={BOURG} ouverte />, C.fichePosee({ recette: BOURG, ouverte: true })],
    [<R.FichePosee recette={DAL} petite date="2026-11-19" aujourdhui={AUJ} angle={3} nouveau />, C.fichePosee({ recette: DAL, petite: true, date: "2026-11-19", aujourdhui: AUJ, angle: 3, nouveau: true })],
    [<R.LigneIngredient nom="ail" />, C.ligneIngredient({ nom: "ail" })],
    [<R.LigneIngredient nom="huile d'olive" garde />, C.ligneIngredient({ nom: "huile d'olive", garde: true })],
  ],
  "fiche ouverte": [
    [<R.FicheOuverte recette={BOURG} statut="hors" aujourdhui={AUJ} />, C.ficheOuverte({ recette: BOURG, statut: "hors", aujourdhui: AUJ })],
    [<R.FicheOuverte recette={BOURG} statut="cuite" aujourdhui={AUJ} maxTampons={2} nouveau mouvement="sortie" />, C.ficheOuverte({ recette: BOURG, statut: "cuite", aujourdhui: AUJ, maxTampons: 2, nouveau: true, mouvement: "sortie" })],
    [<R.FicheOuverte recette={DAL} statut="menu" halo={false} />, C.ficheOuverte({ recette: DAL, statut: "menu", halo: false })],
    [<R.FicheOuverte recette={BOURG} garde={["ail", "oignon"]} />, C.ficheOuverte({ recette: BOURG, garde: ["ail", "oignon"] })],
    [<R.FicheOuverte recette={DAL} confirmation={<R.Confirmation phrase="La recette et ses tampons seront supprimés." oui="Supprimer la recette" cle="recette" focus={false} />} />,
      C.ficheOuverte({ recette: DAL, confirmation: C.confirmation({ phrase: "La recette et ses tampons seront supprimés.", oui: "Supprimer la recette", cle: "recette" }) })],
  ],
  "fiche vierge": [
    [<R.FicheVierge etat="vierge" />, C.ficheVierge({ etat: "vierge" })],
    [<R.FicheVierge nom="dal de lentilles corail" ingredients={DAL.ingredients} id="saisie" />, C.ficheVierge({ nom: "dal de lentilles corail", ingredients: DAL.ingredients, id: "saisie" })],
    [<R.FicheVierge titre="Modifier la recette" nom={BOURG.nom} ingredients={BOURG.ingredients} erreurNom="La recette a besoin d'un nom." cle="r1" />,
      C.ficheVierge({ titre: "Modifier la recette", nom: BOURG.nom, ingredients: BOURG.ingredients, erreurNom: "La recette a besoin d'un nom.", cle: "r1" })],
    [<R.FicheVierge nom="dal" ingredients={["riz"]} etat="en-cours" />, C.ficheVierge({ nom: "dal", ingredients: ["riz"], etat: "en-cours" })],
    [<R.FicheVierge nom="dal" ingredients={["riz"]} etat="echec" avertissement="Modifiée sur un autre appareil." />, C.ficheVierge({ nom: "dal", ingredients: ["riz"], etat: "echec", avertissement: "Modifiée sur un autre appareil." })],
    [<R.FicheVierge nom="dal" texte={"riz\nlentilles"} />, C.ficheVierge({ nom: "dal", ingredients: ["riz", "lentilles"] })],
  ],
  "feuille et lignes": [
    [<R.Feuille titre="Produits basiques" compte="4" cle="basiques"><R.LigneEntree nom="yaourts nature" cle="yaourts nature" /><R.LigneAjout id="ajout-basique" cle="basiques" indication="Ajouter un produit basique" /></R.Feuille>,
      C.feuille({ titre: "Produits basiques", compte: "4", cle: "basiques", lignes: C.ligneEntree({ nom: "yaourts nature", cle: "yaourts nature" }) + C.ligneAjout({ id: "ajout-basique", cle: "basiques", indication: "Ajouter un produit basique" }) })],
    [<R.Feuille onglet={{ texte: "Biocoop", teinte: 3 }} compte="1 sur 2" cible cle="bio"><R.LigneArticle id="a1" cle="a1" nom="lait d'avoine" pris basique poignee /></R.Feuille>,
      C.feuille({ onglet: { texte: "Biocoop", teinte: 3 }, compte: "1 sur 2", cible: true, cle: "bio", lignes: C.ligneArticle({ id: "a1", cle: "a1", nom: "lait d'avoine", pris: true, basique: true, poignee: true }) })],
    [<R.Feuille titre="À répartir" pointilles />, C.feuille({ titre: "À répartir", pointilles: true })],
    [<R.LigneArticle id="a2" nom="carottes" etat="signal" droite={<R.Bouton libelle="Choisir l'enseigne" taille="petit" />} />,
      C.ligneArticle({ id: "a2", nom: "carottes", etat: "signal", droite: C.bouton({ libelle: "Choisir l'enseigne", taille: "petit" }) })],
    [<R.LigneArticle id="a3" nom="oignon" nombre={3} basique />, C.ligneArticle({ id: "a3", nom: "oignon", nombre: 3, basique: true })],
    [<R.LigneArticle id="a4" nom="crème" nombre={1} />, C.ligneArticle({ id: "a4", nom: "crème", nombre: 1 })],
    [<R.LigneEntree nom="Biocoop" meta="14 produits" action="modifier" poignee cle="bio" />, C.ligneEntree({ nom: "Biocoop", meta: "14 produits", action: "modifier", poignee: true, cle: "bio" })],
    [<R.LigneEntree nom="Alex" action="aucune" />, C.ligneEntree({ nom: "Alex", action: "aucune" })],
    [<R.LigneEntree nom="Biocoop" action="modifier" poignee cle="bio" etat="trou" />, C.ligneEntree({ nom: "Biocoop", action: "modifier", poignee: true, cle: "bio", etat: "trou" })],
    [<R.LigneAjout id="x" indication="Ajouter un article" valeur="riz" />, C.ligneAjout({ id: "x", indication: "Ajouter un article", valeur: "riz" })],
    [<R.ChoixEnseigne article="carottes" enseignes={[{ cle: "bio", nom: "Biocoop" }, { cle: "m", nom: "Marché" }]} />, C.choixEnseigne({ article: "carottes", enseignes: [{ cle: "bio", nom: "Biocoop" }, { cle: "m", nom: "Marché" }] })],
  ],
  "navigation et états": [
    [<R.Navigation active="courses" />, C.navigation({ active: "courses" })],
    [<R.IndexAZ lettres={["B", "C", "L"]} />, C.indexAZ({ lettres: ["B", "C", "L"] })],
    [<R.Message ton="confirmation" texte="2 basiques ajoutés." mouvement="arrivee" />, C.message({ ton: "confirmation", texte: "2 basiques ajoutés.", mouvement: "arrivee" })],
    [<R.Message ton="erreur" texte="Le changement n'a pas été enregistré. Merci de réessayer." action={<R.Bouton libelle="Réessayer" />} />,
      C.message({ ton: "erreur", texte: "Le changement n'a pas été enregistré. Merci de réessayer.", action: C.bouton({ libelle: "Réessayer" }) })],
    [<R.Confirmation phrase="Les 3 articles pris quittent la liste. Les 9 autres restent." oui="Retirer les 3 articles" non="Annuler" cle="pris" focus={false} />,
      C.confirmation({ phrase: "Les 3 articles pris quittent la liste. Les 9 autres restent.", oui: "Retirer les 3 articles", non: "Annuler", cle: "pris" })],
    [<R.Vide texte="Aucun plat au menu." actions={<R.Bouton libelle="Choisir des plats" variante="lien" />} />, C.vide({ texte: "Aucun plat au menu.", actions: C.bouton({ libelle: "Choisir des plats", variante: "lien" }) })],
    [<R.Squelette rangees={3} />, C.squelette({ rangees: 3 })],
    [<R.Icone nom="poignee" taille="petite" />, `<svg class="icone" data-icone="poignee" data-taille="petite" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${(await import("@ds/js/icones.js")).ICONES.poignee}</svg>`],
  ],
};

describe("équivalence avec le design system", () => {
  for (const [famille, cas] of Object.entries(CAS)) {
    it(famille, () => { for (const [element, attendu] of cas) comparer(element, attendu); });
  }

  it("couvre chaque fonction de composants.js", () => {
    const fonctions = Object.entries(C).filter(([, v]) => typeof v === "function").map(([k]) => k)
      .filter((k) => !["esc", "idUnique", "trait"].includes(k));
    const portees = { bouton: "Bouton", boutonIcone: "BoutonIcone", segment: "Segment", champ: "Champ", zoneIngredients: "ZoneIngredients", pastille: "Pastille", tampon: "Tampon", tamponDate: "TamponDate",
      onglet: "Onglet", onglets: "Onglets", personne: "Personne", ficheRangee: "FicheRangee", fichePosee: "FichePosee", ligneIngredient: "LigneIngredient", ficheOuverte: "FicheOuverte", ficheVierge: "FicheVierge",
      feuille: "Feuille", ligneArticle: "LigneArticle", ligneEntree: "LigneEntree", ligneAjout: "LigneAjout", choixEnseigne: "ChoixEnseigne", navigation: "Navigation", indexAZ: "IndexAZ",
      message: "Message", confirmation: "Confirmation", vide: "Vide", squelette: "Squelette", ambiance: "Ambiance", halo: "Halo" };
    for (const f of fonctions) expect(R[portees[f]], `${f} n'a pas de composant React`).toBeTypeOf("function");
  });
});
