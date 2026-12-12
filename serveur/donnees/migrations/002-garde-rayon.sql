-- Le garde-manger en deux rayons, sec et frais (12 décembre 2026, retour de recette).
-- Les produits déjà au garde-manger passent au sec.
ALTER TABLE garde ADD COLUMN rayon text NOT NULL DEFAULT 'sec' CHECK (rayon IN ('sec', 'frais'));
