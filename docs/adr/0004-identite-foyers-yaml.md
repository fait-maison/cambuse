# ADR 0004 : l'identité par Authelia, les foyers dans un fichier de l'application

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `identite`, `deploiement`

## Contexte

Authelia authentifie déjà les personnes sur le NAS et transmet leur identité dans des en-têtes (`Remote-User`, `Remote-Name`, `Remote-Groups`). L'application n'a pas de comptes propres (`PRODUCT.md`). Il reste à savoir à quel foyer appartient une personne, et qui sont les personnes d'un foyer, à afficher dans Foyer avec leur prénom et leur avatar. Le foyer n'a pas de nom.

## Décision

L'application ne lit que `Remote-User`. Le rattachement vit dans un fichier de l'application, `foyers.yaml`, tenu par la personne qui héberge et livré par une ConfigMap (values Helm) : pour chaque foyer, un identifiant, éventuellement `depart: origine`, et ses personnes (identifiant Authelia, prénom).

- Au démarrage, le serveur crée les foyers absents, vides, et met à jour les personnes. Une personne retirée du fichier perd l'accès ; ses plats cuisinés gardent son prénom.
- Foyer affiche toutes les personnes du fichier, même avant leur première visite.
- Une personne absente du fichier voit « Aucun foyer ». Une personne dans deux foyers fait échouer le démarrage. Sans `Remote-User`, le serveur répond 401.
- En local, sans Authelia, `CAMBUSE_DEV_USER` tient lieu d'en-tête, hors production seulement, avec `foyers.dev.yaml`.

## Conséquences

- Rien à configurer dans Authelia au-delà des comptes. Ouvrir un foyer demande de modifier les values Helm et de redéployer.
- Le prénom affiché vient du fichier, pas d'Authelia.
- Le serveur doit être joignable seulement par l'ingress, et l'ingress doit réécrire `Remote-User` : sans cela, n'importe qui pourrait se faire passer pour une personne. C'est vérifié au déploiement (`specs/deploiement.md`).
- Le rattachement n'est pas tenu dans Authelia. La personne qui crée un compte doit aussi l'ajouter au fichier.

## Options écartées

- **Un groupe Authelia par foyer, créé automatiquement à la première visite** : rien à configurer dans l'application, mais une faute de frappe crée un foyer fantôme, et une personne n'apparaît qu'après sa première visite.
- **Des groupes Authelia déclarés dans la configuration** : même lecture, avec un redéploiement à chaque nouveau foyer.
- **Lire le fichier des comptes d'Authelia** : l'application dépendrait du stockage interne d'Authelia, et ce fichier contient les empreintes des mots de passe.
