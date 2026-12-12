-- Les foyers cloisonnés jusque dans les clés (audit de sécurité, 12 décembre 2026) : une ligne de
-- menu, un plat cuisiné, un produit ou un article ne peut désigner qu'une recette ou une enseigne
-- de son propre foyer, et une suppression en cascade ne traverse jamais d'un foyer à l'autre.
ALTER TABLE recette ADD CONSTRAINT recette_foyer_id UNIQUE (foyer, id);
ALTER TABLE enseigne ADD CONSTRAINT enseigne_foyer_id UNIQUE (foyer, id);

ALTER TABLE menu DROP CONSTRAINT menu_recette_fkey,
  ADD CONSTRAINT menu_recette_fkey FOREIGN KEY (foyer, recette) REFERENCES recette (foyer, id) ON DELETE CASCADE;
ALTER TABLE cuisine DROP CONSTRAINT cuisine_recette_fkey,
  ADD CONSTRAINT cuisine_recette_fkey FOREIGN KEY (foyer, recette) REFERENCES recette (foyer, id) ON DELETE CASCADE;
ALTER TABLE produit DROP CONSTRAINT produit_enseigne_fkey,
  ADD CONSTRAINT produit_enseigne_fkey FOREIGN KEY (foyer, enseigne) REFERENCES enseigne (foyer, id) ON DELETE CASCADE;
-- Un article sans enseigne (« À répartir ») n'est pas vérifié ; supprimer l'enseigne ne vide que la colonne enseigne
ALTER TABLE article DROP CONSTRAINT article_enseigne_fkey,
  ADD CONSTRAINT article_enseigne_fkey FOREIGN KEY (foyer, enseigne) REFERENCES enseigne (foyer, id) ON DELETE SET NULL (enseigne);
