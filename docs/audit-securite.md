# Audit de sécurité de Cambuse (T27)

12 décembre 2026, sur la version 1.0.0 en production (`https://cambuse.abmania.org`). Revue du code par un agent indépendant (preuves de concept exécutées sur une base jetable), vérifications outillées (npm, Trivy, gitleaks, rendu du chart) et lecture de la configuration réelle du homelab (`aBMania/homelab`). Les corrections sont dans les commits `e16e40a` à `d353ba2`.

## Modèle de menace

- **Frontières de confiance** :
  - le navigateur, tout ce qu'il envoie : corps des gestes, identifiants, adresses, en-têtes, dont un `Remote-User` forgé ;
  - Traefik et Authelia, qui posent `Remote-User` ;
  - les autres pods du cluster ;
  - le fichier des foyers et la bibliothèque de départ (values chiffrées) ;
  - les dépendances npm, l'image de base, les actions GitHub.
- **Ce qui a de la valeur** : les données de chaque foyer (recettes, liste, plats cuisinés, qui a cuisiné quoi), l'étanchéité entre foyers, la disponibilité du pod unique, la chaîne de confiance de l'identité.
- **Attaquants considérés** : une personne connectée par Authelia qui n'a pas de foyer, ou qui veut atteindre un autre foyer que le sien ; quelqu'un d'internet sans session ; un pod compromis dans le cluster ; une dépendance ou une image compromise.

## Constats

| # | Gravité | Constat | État |
|---|---|---|---|
| 1 | **Critique** | Un foyer pouvait s'approprier, écraser puis supprimer les recettes d'un autre foyer, avec leurs plats cuisinés et lignes de menu en cascade | Corrigé (`e16e40a`) |
| 2 | Moyenne | Une adresse encodée (`/%61pi/…`) contournait le contrôle d'identité | Corrigé (`42b0df4`) |
| 3 | Moyenne | Aucun plafond de volume, de flux SSE ni de délai d'attente de la base : un membre pouvait bloquer le pod pour tous | Corrigé (`9bb29b0`) |
| 4 | Basse | Image : 47 vulnérabilités hautes ou critiques (Debian bookworm, npm embarqué) | Corrigé : distroless Debian 13, 0 (`d353ba2`) |
| 5 | Basse | Jeton de compte de service Kubernetes monté sans usage | Corrigé (`d353ba2`) |
| 6 | Basse | Règle réseau de la base désactivée par défaut dans le chart | Corrigé (activée ; déjà active sur le homelab) |
| 7 | Basse | CI : jeton GitHub aux droits par défaut, actions et images non épinglées | Corrigé (`d353ba2`) |
| 8 | Basse | `.dockerignore` n'excluait pas les fichiers d'environnement et les values locales | Corrigé (`d353ba2`) |
| 9 | Basse | Pas de HSTS, de Permissions-Policy ni de COOP ; `X-Forwarded-For` cru de partout | Corrigé (`d353ba2`) |

### 1. Écriture d'un foyer dans un autre (critique)

L'identifiant d'une recette nouvelle vient du client (`enregistrer-recette`), et les identifiants sont globaux. L'écriture faisait `INSERT … ON CONFLICT (id) DO UPDATE SET foyer = EXCLUDED.foyer, …`. Les identifiants des recettes de départ sont devinables (`maison:recette-001`). L'attaque, en trois temps :

1. Une personne du foyer B envoie `enregistrer-recette` avec l'identifiant d'une recette du foyer A.
2. La recette passe dans le foyer B, avec le nom et les ingrédients de l'attaquant.
3. Un `supprimer-recette` l'efface, et la cascade emporte le menu et les plats cuisinés du foyer A.

Le foyer A n'en voyait rien : ni nouvelle version, ni événement. Sans effet en production aujourd'hui (un seul foyer de deux personnes), mais contraire à la promesse des foyers indépendants.

**Correction** : l'écriture ne change jamais le foyer d'une ligne (`… DO UPDATE … WHERE foyer = EXCLUDED.foyer`, nombre de lignes vérifié). Une ligne d'un autre foyer fait refuser le geste (`invalide`) sans rien écrire, et les suppressions sont bornées au foyer. La migration 003 ajoute les clés composées `(foyer, id)` : même la base refuse qu'une ligne de menu, un plat cuisiné, un produit ou un article désigne une recette ou une enseigne d'un autre foyer, et aucune cascade ne traverse. Tests de non-régression au niveau de la base et de l'API ; la preuve de concept échoue désormais.

### 2. Contournement par une adresse encodée (moyenne)

Le crochet d'identité comparait l'adresse brute à `/api/`, alors que le routeur décode l'adresse : `/%61pi/etat` atteignait `/api/etat` sans personne ni foyer. L'échec n'était sûr que par hasard (une lecture avec un foyer nul levait une erreur). **Correction** : la décision se prend sur la route reconnue, et un second verrou refuse toute route `/api` protégée sans identité établie.

### 3. Engorgement du pod (moyenne)

Un membre pouvait faire grossir son foyer sans limite (environ 1 000 ingrédients par recette de 4 000 caractères, recettes et articles sans fin), ouvrir des centaines de flux SSE, et faire attendre toutes les requêtes de tous les foyers derrière un pool de 5 connexions sans délai.

**Corrections** :
- **Plafonds dans les règles partagées** : 2 000 recettes, 100 ingrédients par recette, 1 000 articles, 50 enseignes, 500 produits par enseigne, 500 basiques, 500 produits au garde-manger, 50 000 plats cuisinés. Un geste qui les dépasserait est refusé ; une liste déjà au-delà peut toujours rétrécir.
- **Délais de la base** : 5 s pour obtenir une connexion, 10 s par requête.
- **Flux SSE** : au plus 10 par personne, et l'ouverture d'un flux ne lit plus que la version du foyer.

## Vérifié et sain

- **Injection SQL** : toutes les valeurs passent en paramètres ; les noms de tables et de colonnes viennent d'une liste fixe.
- **Lectures cloisonnées** : état, journal, rattrapage SSE et personnes sont toujours filtrés par le foyer de la requête. Les règles vérifient que chaque identifiant reçu existe dans l'état du foyer.
- **`Remote-User`** :
  - l'en-tête du navigateur est effacé par Traefik, puis Authelia pose le sien ;
  - deux en-têtes envoyés ensemble sont refusés ;
  - une personne absente du fichier des foyers reçoit 403 ;
  - l'identifiant de développement est ignoré en production.
  - Vérifié en production : 401 sans session, et 401 avec un en-tête forgé.
- **Traefik** (configuration du homelab) : aucune source de confiance pour les en-têtes `X-Forwarded-*`, que Traefik réécrit donc. Traefik est derrière un LoadBalancer, pas sur le réseau de l'hôte, donc la règle réseau « Traefik seulement » s'applique bien à ses pods. Les politiques Cilium globales du homelab interdisent en plus aux pods l'accès au réseau local et à l'API Kubernetes.
- **Gestes** :
  - un schéma JSON par geste, sans propriété en trop ni conversion de type ;
  - un UUID pour l'identifiant du geste ;
  - un corps limité à 64 Ko ;
  - seul `application/json` est accepté, donc pas de CSRF par formulaire ;
  - pas de CORS ;
  - aucun GET qui modifie quoi que ce soit.
- **Rejeu** : un geste renvoyé rend sa réponse d'origine ; l'identifiant d'un geste d'un autre foyer est refusé. Le verrou du foyer range les gestes simultanés l'un après l'autre.
- **Réponses** :
  - CSP stricte (`default-src 'self'`, `script-src 'self'`, `frame-ancestors 'none'`, `base-uri 'none'`), `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `no-store` sur l'API ;
  - erreurs génériques, détails seulement dans les journaux ;
  - pas d'en-têtes ni de corps dans les journaux.
- **Client** :
  - le seul `dangerouslySetInnerHTML` est nourri par la table fixe des icônes ;
  - rien dans le `localStorage` ;
  - identifiants encodés dans les adresses.
- **Pod** :
  - non root, système de fichiers en lecture seule, aucune capacité, seccomp `RuntimeDefault` ;
  - namespace en Pod Security `restricted`.
- **Secrets et dépendances** :
  - adresse de la base fournie par le secret CloudNativePG ;
  - foyers et bibliothèque de départ chiffrés par sops dans le homelab ;
  - aucun secret dans les 77 commits de l'historique (gitleaks) ;
  - `npm audit` : 0 vulnérabilité, avec ou sans les outils de développement, signatures du registre vérifiées. Seul script d'installation : esbuild, outil de build absent de l'image.

## Recommandations restantes

Hors périmètre des corrections, ou à décider :

- **Mettre la production à jour** : publier une version 1.0.1 (tag) et monter la version du chart dans `aBMania/homelab`. Jusque-là, la production tourne sur 1.0.0, sans ces corrections.
- **Données personnelles** : le journal des gestes garde pour toujours qui a fait quoi, et quand. Décider d'une durée de conservation (question ouverte de `specs/donnees.md`) et d'une façon d'effacer une personne qui quitte un foyer.
- **Sauvegardes propres à la base** : CloudNativePG vers S3, quand le MinIO du homelab existera. Aujourd'hui, les instantanés ZFS du disque suffisent.
- **CI** :
  - passer les actions à leurs versions majeures actuelles, qui tournent sur Node 24 (GitHub signale la fin de Node 20) ;
  - laisser Dependabot ou Renovate tenir à jour les actions et les dépendances npm épinglées.
- **Limite de débit par personne** sur les gestes (middleware `ratelimit` de Traefik, ou côté serveur), si plusieurs foyers arrivent.
- **Règle réseau en sortie** pour le pod (DNS et la base seulement), en plus des politiques Cilium globales.
- **Interface** : un geste refusé pour plafond dépassé (par exemple plus de 100 ingrédients) ne s'affiche pas et ne dit rien ; un message serait à écrire, d'après `DESIGN.md`.
- **CSP** : `style-src-attr 'unsafe-inline'` reste nécessaire pour les encres des pastilles (attributs `style`) ; à retirer si elles passent par des classes.
- **Le flux SSE** ne tient pas compte de la contre-pression de l'écriture ; sans effet avec les plafonds actuels.
- **Développement** : le serveur local écoute sur `127.0.0.1` avec une personne simulée ; une page piégée pourrait l'atteindre par rebinding DNS. Ne pas laisser `npm run dev` tourner sans raison.
- **Historique public** : les deux identifiants LLDAP du foyer sont apparus quelques minutes dans la description de `aBMania/homelab#1253`. La révision peut être supprimée par le propriétaire du dépôt.
