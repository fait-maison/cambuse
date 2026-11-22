/* ==========================================================================
   Le prototype : l'état de l'interface, le rendu des pages et les gestes.
   La visionneuse autour (appareil, thème, données, simulations) n'est pas
   l'application.
   ========================================================================== */
import * as C from "./ds/js/composants.js";
import * as F from "./ds/js/formats.js";
import * as E from "./etat.js";
import { PAGES } from "./pages.js";
import { DONNEES, FOYER_VIDE } from "./donnees.js";

const $ = (id) => document.getElementById(id);
const ecran = $("ecran"), defile = $("defile"), haut = $("haut"), bas = $("bas"), index = $("index"), ambiance = $("ambiance"), annonce = $("annonce");
const STOCKAGE = "veggie-prototype-assemble";
const JEUX = { origine: DONNEES, vide: FOYER_VIDE };

/* ---------- État ---------- */
const vue = { d: "m", schema: "clair", jeu: "origine", echec: false };
let e;
const uiVierge = () => ({ page: "au-menu", fiche: null, saisie: null, recherche: "", tri: "az", enseigneActive: null, confirmation: null, choix: null, signal: null, edition: null, cible: null, glisse: null, animer: {}, message: null, chargement: false, focusConfirmation: false });
let ui = uiVierge();

function charger() {
  try {
    const s = JSON.parse(localStorage.getItem(STOCKAGE) || "null");
    if (s?.e && s?.vue) {
      Object.assign(vue, s.vue, { echec: false }); e = s.e;
      /* Les onglets prennent désormais les six encres : une enseigne enregistrée avant reçoit la sienne */
      if (e.enseignes.every((x) => x.teinte <= 3)) e.enseignes.forEach((x, i) => { x.teinte = (i % 6) + 1; });
      return;
    }
  } catch { /* stockage indisponible */ }
  e = E.creerEtat(JEUX[vue.jeu]);
}
function sauver() { try { localStorage.setItem(STOCKAGE, JSON.stringify({ e, vue: { d: vue.d, schema: vue.schema, jeu: vue.jeu } })); } catch { /* rien */ } }
function repartir(jeu = vue.jeu) { vue.jeu = jeu; e = E.creerEtat(JEUX[jeu]); ui = uiVierge(); }

/* ---------- Rendu ---------- */
let cleAmbiance = "";
function rendre({ hautDePage = false } = {}) {
  const c = { e, ui, d: vue.d };
  const fn = vue.d === "m" ? (ui.saisie ? PAGES.ajouter : ui.fiche ? PAGES.fiche : PAGES[ui.page]) : PAGES[ui.page];
  const r = ui.chargement ? { contenu: C.squelette({ rangees: 5 }), encres: ["orange", "jaune", "rose"] } : fn(c);

  /* Le focus et la sélection survivent au rendu */
  const actif = document.activeElement;
  const idActif = actif && actif !== document.body && ecran.contains(actif) ? actif.id : null;
  const sel = idActif && typeof actif.selectionStart === "number" ? [actif.selectionStart, actif.selectionEnd] : null;

  defile.innerHTML = r.contenu;
  defile.classList.toggle("effacement-bas", vue.d === "m" && !!r.principal);
  const nav = C.navigation({ active: ui.page === "historique" ? "au-menu" : ui.page });
  haut.innerHTML = vue.d === "d" ? nav : "";
  const msg = ui.message ? `<div class="proto-message">${C.message({ ton: ui.message.ton, texte: ui.message.texte, mouvement: ui.message.etape })}</div>` : "";
  bas.innerHTML = msg + (r.principal ? `<div class="proto-principal">${r.principal}</div>` : "") + (vue.d === "m" ? nav : "");
  index.innerHTML = r.index || "";
  const [lieuA, lieuB] = r.lieux ?? ["haut", "bas"];
  const cle = `${ui.page}|${r.encres.join()}|${lieuA}|${lieuB}`;
  if (cle !== cleAmbiance) { cleAmbiance = cle; ambiance.innerHTML = C.ambiance({ encres: r.encres, lieu: lieuA, graine: ui.page }) + C.ambiance({ encres: r.encres, lieu: lieuB, graine: `${ui.page}-bas` }); }

  if (idActif) {
    const el = document.getElementById(idActif);
    if (el && ecran.contains(el)) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange) try { el.setSelectionRange(...sel); } catch { /* rien */ } }
  }
  const tabs = defile.querySelector(".onglets");
  if (tabs) { const on = tabs.querySelector('[aria-selected="true"]'); tabs.scrollLeft = on ? on.offsetLeft - tabs.offsetLeft - parseFloat(getComputedStyle(tabs).paddingLeft) : 0; }
  defile.toggleAttribute("data-index", !!r.index);
  collerFiche();
  if (ui.focusConfirmation) { defile.querySelector(".confirmation-phrase")?.focus(); ui.focusConfirmation = false; }
  if (hautDePage) defile.scrollTop = 0;
  ui.animer = {};
  ui.signal = null;
  sauver();
  majVisionneuse();
}

/* La fiche ouverte à l'ordinateur reste en vue. Plus longue que l'écran, elle défile avec la page
   et se fixe quand son bas arrive en vue (un « sticky » dont le haut devient négatif). */
function collerFiche() {
  const dr = defile.querySelector(".proto-droite:not(.proto-droite-libre)");
  if (!dr || vue.d !== "d") return;
  const marge = 24, h = dr.offsetHeight, v = defile.clientHeight;
  dr.style.top = `${Math.min(marge, v - h - marge)}px`;
}
window.addEventListener("load", collerFiche);

/* ---------- Navigation entre pages et écrans ---------- */
function aller(page) {
  Object.assign(ui, { page, fiche: null, saisie: null, confirmation: null, choix: null, edition: null, recherche: page === "recettes" ? ui.recherche : ui.recherche });
  rendre({ hautDePage: true });
}
function ouvrirFiche(id) {
  Object.assign(ui, { fiche: id, saisie: null, confirmation: null, animer: { fiche: true } });
  rendre({ hautDePage: vue.d === "m" });
}
function informer(texte, ton = "confirmation") {
  ui.message = { ton, texte, etape: "arrivee" };
  clearTimeout(informer.t);
  informer.t = setTimeout(() => { if (!ui.message) return; ui.message.etape = "depart"; rendre(); setTimeout(() => { ui.message = null; rendre(); }, 200); }, 4000);
}
function annoncer(texte) { annonce.textContent = ""; requestAnimationFrame(() => { annonce.textContent = texte; }); }

/* ---------- Saisie d'une recette ---------- */
function enregistrer() {
  const s = ui.saisie;
  if (!s || (!s.nom.trim() && !s.texte.trim())) return;
  if (!s.nom.trim()) { s.erreur = "La recette a besoin d'un nom."; rendre(); $("saisie-nom")?.focus(); return; }
  s.etat = "en-cours";
  rendre();
  setTimeout(() => {
    if (vue.echec) { vue.echec = false; s.etat = "echec"; rendre(); return; }
    const id = E.enregistrerRecette(e, { id: s.id, nom: s.nom, texte: s.texte });
    ui.saisie = null;
    if (vue.d === "d" && !["recettes", "au-menu", "historique"].includes(ui.page)) ui.page = "recettes";
    ouvrirFiche(id);
  }, 700);
}

/* ---------- Ajouts au clavier (Entrée) ---------- */
function ajoutClavier(input) {
  const v = input.value;
  if (!v.trim()) return;
  const id = input.id;
  if (id === "ajout-basique") E.ajouterBasique(e, v);
  else if (id === "ajout-garde") E.ajouterGarde(e, v);
  else if (id === "ajout-enseigne") E.ajouterEnseigne(e, v);
  else if (id.startsWith("ajout-produit-")) E.ajouterProduit(e, id.slice("ajout-produit-".length), v);
  else if (id === "ajout-article" || id.startsWith("ajout-")) {
    const cle = id === "ajout-article" ? null : id.slice("ajout-".length);
    const r = E.ajouterArticle(e, v, cle && cle !== "repartir" ? cle : undefined);
    if (r.deja) {
      ui.signal = r.deja.id;
      if (vue.d === "m") ui.enseigneActive = r.deja.enseigne ?? "repartir";
      annoncer(`${r.deja.nom} : déjà dans la liste`);
    }
  }
  input.value = "";
  rendre();
}

/* ---------- Gestes ---------- */
const cleProche = (el, sel = "[data-cle]") => el.closest(sel)?.dataset.cle;
let rendreApres;

ecran.addEventListener("click", (ev) => {
  const lien = ev.target.closest("a");
  if (lien) {
    ev.preventDefault();
    const h = lien.getAttribute("href") || "";
    if (lien.classList.contains("navigation-lien")) return aller(h.slice(1));
    if (lien.classList.contains("index-az-lettre")) { const cible = defile.querySelector(h); if (cible) defile.scrollTo({ top: cible.offsetTop - defile.offsetTop - 12 }); }
    return;
  }
  const b = ev.target.closest("[data-action]");
  if (!b || !ecran.contains(b)) return;
  if (b.getAttribute("aria-disabled") === "true") return;
  const a = b.dataset.action, v = b.dataset.valeur;
  const recetteDe = () => cleProche(b, ".fiche");
  switch (a) {
    case "aller": return aller(v);
    case "ouvrir": return ouvrirFiche(recetteDe());
    case "ajouter-menu": E.ajouterAuMenu(e, b.closest(".fiche").dataset.cle); break;
    case "retirer-menu": E.retirerDuMenu(e, b.closest(".fiche").dataset.cle); break;
    case "cuisinee": { const id = recetteDe(); E.marquerCuisinee(e, id); ui.animer.tampon = id; break; }
    case "enlever-tampon": E.enleverTampon(e, recetteDe(), v); break;
    case "fermer": Object.assign(ui, { fiche: null, confirmation: null }); break;
    case "modifier": {
      if (b.closest('.fiche[data-position="ouverte"]')) { const r = E.recette(e, recetteDe()); ui.saisie = { id: r.id, nom: r.nom, texte: r.ingredients.join("\n"), etat: "saisie" }; ui.confirmation = null; return rendre({ hautDePage: vue.d === "m" }); }
      ui.edition = cleProche(b, "li[data-cle]"); ui.confirmation = null; break;
    }
    case "supprimer": ui.confirmation = { type: "recette" }; ui.focusConfirmation = true; break;
    case "ajouter-recette": Object.assign(ui, { saisie: { nom: "", texte: "", etat: "vierge" }, fiche: null, confirmation: null }); return rendre({ hautDePage: true });
    case "annuler": ui.saisie = null; break;
    case "effacer": ui.recherche = ""; break;
    case "retirer-pris": ui.confirmation = { type: "pris" }; ui.focusConfirmation = true; break;
    case "basiques": { const n = E.ajouterBasiques(e); if (n) informer(F.basiquesAjoutes(n)); break; }
    case "choisir-ouvrir": ui.choix = ui.choix === v ? null : v; break;
    case "deplacer": return; /* la poignée se glisse, elle ne s'ouvre pas */
    case "choisir-enseigne": E.choisirEnseigne(e, ui.choix, v); ui.choix = null; break;
    case "ajouter-article": { const champ = $("ajout-article"); if (champ) return ajoutClavier(champ); break; }
    case "onglet": ui.enseigneActive = b.dataset.cle; ui.choix = null; break;
    case "retirer": {
      const liste = cleProche(b, ".feuille"), nom = cleProche(b, "li[data-cle]");
      if (liste === "basiques") E.retirerBasique(e, nom);
      else if (liste === "garde") E.retirerGarde(e, nom);
      else if (liste?.startsWith("produits-")) E.retirerProduit(e, liste.slice("produits-".length), nom);
      break;
    }
    case "monter": E.deplacerEnseigne(e, v, -1); break;
    case "descendre": E.deplacerEnseigne(e, v, 1); break;
    case "enseigne-supprimer": ui.confirmation = { type: "enseigne" }; ui.focusConfirmation = true; break;
    case "enseigne-fermer": ui.edition = null; break;
    case "foyer-modifier": ui.edition = "foyer"; rendre(); $("foyer-nom")?.focus(); return;
    case "foyer-annuler": ui.edition = null; break;
    case "foyer-enregistrer": E.nommerFoyer(e, $("foyer-nom")?.value ?? ""); ui.edition = null; break;
    case "deconnecter": return;
    case "garder": ui.confirmation = null; break;
    case "confirmer": {
      const t = ui.confirmation?.type;
      ui.confirmation = null;
      if (t === "recette") { E.supprimerRecette(e, ui.fiche); Object.assign(ui, { fiche: null, page: "recettes" }); informer("Recette supprimée."); return rendre({ hautDePage: true }); }
      if (t === "pris") E.retirerPris(e);
      if (t === "enseigne") { E.supprimerEnseigne(e, ui.edition); ui.edition = null; }
      break;
    }
    default: return;
  }
  rendre();
});

ecran.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.matches(".ligne-cible input")) {
    /* Le trait se trace d'abord ; le compte suit juste après */
    E.basculerPris(e, cleProche(t, "li[data-cle]"));
    clearTimeout(rendreApres);
    rendreApres = setTimeout(rendre, 260);
    return;
  }
  if (t.name === "tri") { ui.tri = t.value; rendre({ hautDePage: true }); return; }
  if (t.id?.startsWith("ens-nom-")) { E.renommerEnseigne(e, t.id.slice("ens-nom-".length), t.value); rendre(); }
});

ecran.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.id === "recherche") { ui.recherche = t.value; rendre(); return; }
  if (t.id === "saisie-nom" || t.id === "saisie-ingredients") {
    const s = ui.saisie;
    if (t.id === "saisie-nom") { s.nom = t.value; if (t.value.trim()) s.erreur = null; } else s.texte = t.value;
    s.etat = !s.nom && !s.texte ? "vierge" : "saisie";
    rendre();
  }
});

ecran.addEventListener("keydown", (ev) => {
  const t = ev.target;
  if (ev.key === "Escape") {
    if (ui.confirmation) { ui.confirmation = null; rendre(); }
    else if (ui.choix) { ui.choix = null; rendre(); }
    return;
  }
  if (ev.key !== "Enter") return;
  if (t.matches(".ligne-saisie, #ajout-article")) { ev.preventDefault(); ajoutClavier(t); }
  else if (t.id === "foyer-nom") { ev.preventDefault(); E.nommerFoyer(e, t.value); ui.edition = null; rendre(); }
  else if (t.id?.startsWith("ens-nom-")) { ev.preventDefault(); t.blur(); }
});

ecran.addEventListener("submit", (ev) => { ev.preventDefault(); enregistrer(); });

/* Glisser un article vers une autre feuille (ordinateur) */
ecran.addEventListener("dragstart", (ev) => {
  const p = ev.target.closest?.(".ligne-poignee");
  if (!p) return;
  const li = p.closest("li[data-cle]");
  ui.glisse = li.dataset.cle;
  ev.dataTransfer.effectAllowed = "move";
  ev.dataTransfer.setData("text/plain", li.textContent.trim());
  ev.dataTransfer.setDragImage(li, 24, 24);
  requestAnimationFrame(() => li.setAttribute("data-etat", "trou"));
});
ecran.addEventListener("dragover", (ev) => {
  if (!ui.glisse) return;
  const f = ev.target.closest(".feuille[data-cle]");
  ecran.querySelectorAll('.feuille[data-etat="cible"]').forEach((x) => { if (x !== f) x.removeAttribute("data-etat"); });
  if (!f || f.dataset.cle === "repartir" || !E.enseigne(e, f.dataset.cle)) return;
  ev.preventDefault();
  f.setAttribute("data-etat", "cible");
});
ecran.addEventListener("drop", (ev) => {
  const f = ev.target.closest(".feuille[data-cle]");
  if (!ui.glisse || !f) return;
  ev.preventDefault();
  E.choisirEnseigne(e, ui.glisse, f.dataset.cle);
  ui.glisse = null;
  rendre();
});
ecran.addEventListener("dragend", () => { if (ui.glisse) { ui.glisse = null; rendre(); } });

/* ---------- La visionneuse ---------- */
function majVisionneuse() {
  ecran.dataset.appareil = vue.d;
  ecran.dataset.schema = vue.schema;
  document.querySelectorAll("[data-vue]").forEach((b) => {
    const k = b.dataset.vue;
    if (k === "echec") b.setAttribute("aria-pressed", String(vue.echec));
    else if (k === "chargement") b.setAttribute("aria-pressed", String(ui.chargement));
    else if (k in vue) b.setAttribute("aria-pressed", String(vue[k] === b.dataset.valeur));
  });
  mettreAEchelle();
}
function mettreAEchelle() {
  const scene = $("scene"), echelle = $("echelle");
  const w = vue.d === "d" ? 1280 : 390, h = vue.d === "d" ? 800 : 844, marge = vue.d === "d" ? 0 : 20;
  const k = Math.min(1, (scene.clientWidth - marge) / w);
  echelle.style.transform = `scale(${k})`;
  echelle.style.width = `${w}px`;
  scene.style.height = `${h * k + marge}px`;
  scene.style.paddingTop = `${marge / 2}px`;
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button[data-vue]");
  if (!b) return;
  const k = b.dataset.vue, v = b.dataset.valeur;
  if (k === "d") { vue.d = v; cleAmbiance = ""; rendre(); return; }
  if (k === "schema") { vue.schema = v; rendre(); return; }
  if (k === "jeu") { repartir(v); cleAmbiance = ""; rendre({ hautDePage: true }); return; }
  if (k === "reinitialiser") { repartir(); cleAmbiance = ""; rendre({ hautDePage: true }); return; }
  if (k === "echec") { vue.echec = !vue.echec; majVisionneuse(); return; }
  if (k === "chargement") { ui.chargement = true; rendre(); setTimeout(() => { ui.chargement = false; rendre(); }, 1600); }
});
window.addEventListener("resize", () => { clearTimeout(mettreAEchelle.t); mettreAEchelle.t = setTimeout(mettreAEchelle, 80); });

charger();
rendre();
if (document.fonts?.ready) document.fonts.ready.then(() => { mettreAEchelle(); collerFiche(); });
