-- Le schéma initial (specs/donnees.md). Chaque ligne appartient à un foyer ;
-- « rang » garde l'ordre des listes de l'état (menu, articles, enseignes…).
CREATE TABLE foyer (
  id text PRIMARY KEY,
  version integer NOT NULL DEFAULT 0,
  depart text,
  cree_le timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE personne (
  identifiant text PRIMARY KEY,
  foyer text NOT NULL REFERENCES foyer(id),
  prenom text NOT NULL,
  actif boolean NOT NULL DEFAULT true
);
CREATE TABLE recette (
  id text PRIMARY KEY,
  foyer text NOT NULL REFERENCES foyer(id),
  nom text NOT NULL,
  ingredients jsonb NOT NULL DEFAULT '[]',
  rang integer NOT NULL,
  cree_le timestamptz NOT NULL DEFAULT now(),
  modifie_le timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE menu (
  foyer text NOT NULL REFERENCES foyer(id),
  recette text NOT NULL REFERENCES recette(id) ON DELETE CASCADE,
  rang integer NOT NULL,
  PRIMARY KEY (foyer, recette)
);
CREATE TABLE cuisine (
  id text PRIMARY KEY,
  foyer text NOT NULL REFERENCES foyer(id),
  recette text NOT NULL REFERENCES recette(id) ON DELETE CASCADE,
  jour date NOT NULL,
  personne text REFERENCES personne(identifiant),
  rang integer NOT NULL
);
CREATE TABLE enseigne (
  id text PRIMARY KEY,
  foyer text NOT NULL REFERENCES foyer(id),
  nom text NOT NULL,
  teinte integer NOT NULL CHECK (teinte BETWEEN 1 AND 6),
  rang integer NOT NULL
);
CREATE TABLE produit (
  foyer text NOT NULL REFERENCES foyer(id),
  cle text NOT NULL,
  nom text NOT NULL,
  enseigne text NOT NULL REFERENCES enseigne(id) ON DELETE CASCADE,
  rang integer NOT NULL,
  PRIMARY KEY (foyer, cle)
);
CREATE TABLE article (
  id text PRIMARY KEY,
  foyer text NOT NULL REFERENCES foyer(id),
  nom text NOT NULL,
  cle text NOT NULL,
  pris boolean NOT NULL DEFAULT false,
  enseigne text REFERENCES enseigne(id) ON DELETE SET NULL,
  rang integer NOT NULL
);
-- Les origines d'un article : un plat (recette), un basique, un ajout à la main.
CREATE TABLE origine (
  article text NOT NULL REFERENCES article(id) ON DELETE CASCADE,
  rang integer NOT NULL,
  type text NOT NULL CHECK (type IN ('recette', 'basique', 'main')),
  recette text,
  PRIMARY KEY (article, rang)
);
CREATE TABLE basique (
  foyer text NOT NULL REFERENCES foyer(id),
  cle text NOT NULL,
  nom text NOT NULL,
  rang integer NOT NULL,
  PRIMARY KEY (foyer, cle)
);
CREATE TABLE garde (
  foyer text NOT NULL REFERENCES foyer(id),
  cle text NOT NULL,
  nom text NOT NULL,
  rang integer NOT NULL,
  PRIMARY KEY (foyer, cle)
);
-- Le journal des gestes : la synchronisation (rattrapage par version), l'idempotence
-- (un geste renvoyé rend sa réponse d'origine) et les mesures de PRODUCT.md.
CREATE TABLE geste (
  id text PRIMARY KEY,
  foyer text NOT NULL REFERENCES foyer(id),
  version integer NOT NULL,
  nom text NOT NULL,
  params jsonb NOT NULL,
  personne text,
  jour date NOT NULL,
  resultat jsonb NOT NULL,
  recu_le timestamptz NOT NULL DEFAULT now(),
  UNIQUE (foyer, version)
);
CREATE INDEX recette_foyer ON recette (foyer, rang);
CREATE INDEX cuisine_foyer ON cuisine (foyer, rang);
CREATE INDEX cuisine_recette ON cuisine (foyer, recette, jour);
CREATE INDEX article_foyer ON article (foyer, rang);
CREATE INDEX enseigne_foyer ON enseigne (foyer, rang);
