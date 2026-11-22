// @vitest-environment happy-dom
/* Les parcours de PRODUCT.md, de bout en bout dans l'interface (specs/pages.md), avec le vrai
   magasin et un faux serveur qui applique les mêmes règles. Au téléphone (matchMedia faux). */
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { render, screen, within, cleanup, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { appliquer, etatVide } from "../../../regles/index.js";
import { FoyerProvider } from "../etat/FoyerProvider.jsx";
import { App } from "../App.jsx";

afterEach(cleanup);
/* Un téléphone : 390 px de large (le design system passe à l'ordinateur à 60rem). */
beforeEach(() => { window.happyDOM.setViewport({ width: 390, height: 844 }); });

const MOI = { personne: { identifiant: "alex", prenom: "Alex" }, foyer: { id: "w", personnes: [{ identifiant: "alex", prenom: "Alex" }, { identifiant: "sam", prenom: "Sam" }] }, deconnexion: "https://auth.exemple/logout" };

function foyerDeTest() {
  const e = etatVide();
  e.recettes = [
    { id: "chili", nom: "chili sin carne", ingredients: ["haricots rouges", "oignon", "maïs"] },
    { id: "soupe", nom: "soupe de potiron", ingredients: ["potiron", "oignon"] },
  ];
  e.enseignes = [{ id: "bio", nom: "Biocoop", teinte: 1, produits: ["oignon"] }];
  e.basiques = ["pain au levain"];
  return e;
}

/** Un faux réseau : l'état du serveur, des gestes appliqués avec les règles partagées. */
function fauxReseau({ etat = foyerDeTest(), moi = MOI, refus } = {}) {
  let version = 0;
  return {
    lireMoi: async () => { if (refus) throw refus; return moi; },
    lireEtat: async () => ({ version, etat, jour: "2026-11-22" }),
    envoyerGeste: async (g) => {
      const contexte = { jour: "2026-11-22", personne: "alex" };
      const r = appliquer(etat, g, contexte);
      if (!r.resultat.ok) return { ok: false, statut: 404, erreur: r.resultat.erreur };
      etat = r.etat; version++;
      return { ok: true, version, resultat: r.resultat, contexte };
    },
    ouvrirFlux: () => () => {},
    serveur: () => etat,
  };
}

async function ouvrirA(chemin, reseau = fauxReseau()) {
  const lieu = memoryLocation({ path: chemin, record: true });
  const u = userEvent.setup();
  render(<Router hook={lieu.hook}><FoyerProvider reseau={reseau}><App /></FoyerProvider></Router>);
  await screen.findByRole("navigation", { name: "Pages" });
  return { u, lieu, reseau };
}

describe("parcours", () => {
  it("remplir le menu : un plat ajouté depuis Recettes met ses ingrédients dans la liste", async () => {
    const { u, reseau } = await ouvrirA("/recettes");
    const chili = screen.getByRole("button", { name: "chili sin carne" }).closest("article");
    await u.click(within(chili).getByRole("button", { name: "Ajouter au menu" }));
    expect(within(chili).getByRole("button", { name: "Retirer du menu" })).toBeTruthy();
    await u.click(screen.getByRole("link", { name: /Courses/ }));
    expect(await screen.findByText("0 sur 3")).toBeTruthy();
    await waitFor(() => expect(reseau.serveur().menu).toEqual(["chili"]));
  });

  it("faire les courses : prendre un article, puis retirer les articles pris après confirmation", async () => {
    const r = fauxReseau();
    await r.envoyerGeste({ id: "g1", nom: "ajouter-au-menu", params: { recette: "chili" } });
    const { u } = await ouvrirA("/courses", r);
    await u.click(screen.getByRole("tab", { name: /À répartir/ }));
    await u.click(screen.getByLabelText("maïs"));
    expect(screen.getByText("1 sur 3")).toBeTruthy();
    await u.click(screen.getByRole("button", { name: "Retirer les articles pris" }));
    expect(screen.getByText("L'article pris quitte la liste. Les 2 autres restent.")).toBeTruthy();
    await u.keyboard("{Escape}");
    expect(screen.queryByText(/quitte la liste/)).toBeNull();
    await u.click(screen.getByRole("button", { name: "Retirer les articles pris" }));
    await u.click(screen.getByRole("button", { name: "Retirer l'article" }));
    expect(screen.getByText("0 sur 2")).toBeTruthy();
  });

  it("faire les courses : un article déjà à prendre n'est pas ajouté deux fois", async () => {
    const r = fauxReseau();
    await r.envoyerGeste({ id: "g1", nom: "ajouter-au-menu", params: { recette: "chili" } });
    const { u } = await ouvrirA("/courses", r);
    await u.type(screen.getByLabelText("Ajouter un article"), "Oignons{Enter}");
    expect(screen.getByText("0 sur 3")).toBeTruthy();
    expect(screen.getByRole("tab", { selected: true }).textContent).toContain("Biocoop");
  });

  it("ajouter une recette : un nom est demandé, puis la fiche s'ouvre", async () => {
    const { u, reseau } = await ouvrirA("/recettes/nouvelle");
    await u.type(screen.getByLabelText("Ingrédients"), "lentilles corail, lait de coco");
    await u.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByText("La recette a besoin d'un nom.")).toBeTruthy();
    await u.type(screen.getByLabelText("Nom"), "Dal");
    await u.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByRole("heading", { name: "dal", level: 1 })).toBeTruthy();
    expect(screen.getByText("lait de coco")).toBeTruthy();
    await waitFor(() => expect(reseau.serveur().recettes).toHaveLength(3));
  });

  it("cuisiner : le plat passe avec les plats cuisinés, sa croix le remet au menu", async () => {
    const r = fauxReseau();
    await r.envoyerGeste({ id: "g1", nom: "ajouter-au-menu", params: { recette: "soupe" } });
    const { u } = await ouvrirA("/menu", r);
    expect(screen.getByText("1 à cuisiner")).toBeTruthy();
    await u.click(screen.getByRole("button", { name: "Cuisinée : soupe de potiron" }));
    expect(screen.getByText("Rien à cuisiner")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Cuisinés" })).toBeTruthy();
    await u.click(screen.getByRole("button", { name: /Enlever le tampon du 22 nov/ }));
    expect(screen.getByText("1 à cuisiner")).toBeTruthy();
  });

  it("supprimer une recette se confirme en place", async () => {
    const { u, lieu } = await ouvrirA("/recettes/chili");
    await u.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(document.activeElement.textContent).toBe("La recette et ses tampons seront supprimés.");
    await u.click(screen.getByRole("button", { name: "Garder" }));
    await u.click(screen.getByRole("button", { name: "Supprimer" }));
    await u.click(screen.getByRole("button", { name: "Supprimer la recette" }));
    await waitFor(() => expect(lieu.history.at(-1)).toBe("/recettes"));
    expect(screen.queryByRole("button", { name: "chili sin carne" })).toBeNull();
    expect(screen.getByText("Recette supprimée.")).toBeTruthy();
  });

  it("une adresse de recette inconnue montre « Recette introuvable »", async () => {
    await ouvrirA("/recettes/rien");
    expect(screen.getByText("Recette introuvable")).toBeTruthy();
    const lien = screen.getAllByRole("link", { name: "Recettes" }).find((a) => a.closest(".vide"));
    expect(lien.getAttribute("href")).toBe("/recettes");
  });

  it("le foyer montre ses personnes et se déconnecte", async () => {
    await ouvrirA("/foyer");
    const groupe = screen.getByRole("group", { name: "Personnes du foyer" });
    expect(within(groupe).getByText("Alex")).toBeTruthy();
    expect(within(groupe).getByText("Sam")).toBeTruthy();
    expect(within(groupe).getByRole("button", { name: "Se déconnecter" })).toBeTruthy();
  });

  it("une personne absente de foyers.yaml voit « Aucun foyer »", async () => {
    const refus = Object.assign(new Error("aucun-foyer"), { statut: 403, corps: { erreur: "aucun-foyer", deconnexion: "https://auth.exemple/logout" } });
    const lieu = memoryLocation({ path: "/menu" });
    render(<Router hook={lieu.hook}><FoyerProvider reseau={fauxReseau({ refus })}><App /></FoyerProvider></Router>);
    expect(await screen.findByText("Aucun foyer")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Se déconnecter" })).toBeTruthy();
  });

  it("une adresse inconnue mène à Au menu", async () => {
    const { lieu } = await ouvrirA("/ailleurs");
    await act(async () => {});
    expect(lieu.history.at(-1)).toBe("/menu");
  });
});
