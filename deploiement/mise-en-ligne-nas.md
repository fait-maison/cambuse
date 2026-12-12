# Mettre Cambuse en ligne sur le cluster du homelab

Cambuse (ex-Veggie Planner, dépôt `fait-maison/cambuse`) est l'application de menus et de liste de courses du foyer. Ce document dit quoi ajouter au dépôt `ClementineYadro/homelab` pour la faire tourner sur `https://cambuse.${DOMAIN_0}`, derrière Authelia, avec un seul foyer au départ. Les manifestes suivent les conventions du homelab (Flux, sops, cert-manager, middleware `traefik-auth`) et sont prêts à copier.

## Ce qu'est Cambuse, côté cluster

- **Une image** `ghcr.io/fait-maison/cambuse` (Node 24, port 8080, utilisateur non root), et **un chart** `cambuse` publié sur `oci://ghcr.io/fait-maison/helm` (le `HelmRepository` `fait-maison` existe déjà dans `repositories/helm/fait-maison.yaml`).
- **Une base PostgreSQL** : le chart déclare son propre `Cluster` CloudNativePG (base et rôle `cambuse`, une instance, 2 Gi sur la classe par défaut, donc Longhorn). L'opérateur `cloudnative-pg` du cluster suffit.
- **L'identité** : l'application ne gère aucun compte. Elle lit l'en-tête `Remote-User` posé par Authelia (l'`uid` LLDAP) et rattache chaque personne à son foyer d'après une liste fournie par les values (`foyers`). Une personne connectée mais absente de la liste voit « Aucun foyer ».
- **La sécurité de l'en-tête** : l'ingress enchaîne deux middlewares, un créé par le chart qui efface tout `Remote-User` envoyé par le navigateur, puis `traefik-auth@kubernetescrd`. Une NetworkPolicy n'autorise que les pods de Traefik à joindre l'application.
- **Une seule réplique**, stratégie `Recreate` (la synchronisation en direct entre appareils passe par la mémoire du pod).
- **Les données de départ** : la bibliothèque du foyer (recettes, enseignes, basiques, garde-manger), exportée de la base locale de Clémentine, est semée une fois au premier démarrage. Elle est privée : elle voyage dans les values chiffrées, jamais en clair dans le dépôt.

## 1. LLDAP : un groupe pour le foyer

Créer le groupe `cambuse` et y mettre les personnes du foyer (créer leurs comptes au besoin). Noter l'`uid` de chacune : c'est leur identifiant dans Cambuse.

## 2. Authelia : une règle d'accès

Aujourd'hui, `*.${DOMAIN_0}` n'est ouvert qu'au groupe `admin`. Dans `clusters/main/kubernetes/auth/authelia/app/helm-release.yaml`, ajouter cette règle **avant** la règle `${DOMAIN_0}` / `*.${DOMAIN_0}` (Authelia prend la première qui correspond) :

```yaml
          - domain:
              - "cambuse.${DOMAIN_0}"
            policy: one_factor
            subject: group:cambuse
```

`two_factor` convient aussi si le foyer a ses seconds facteurs.

## 3. L'application : `clusters/main/kubernetes/apps/cambuse/`

`ks.yaml` :

```yaml
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: cambuse
  namespace: flux-system
spec:
  interval: 10m
  path: clusters/main/kubernetes/apps/cambuse/app
  prune: true
  sourceRef:
    kind: GitRepository
    name: cluster
```

`app/kustomization.yaml` :

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - valeurs.secret.yaml
  - helm-release.yaml
```

`app/namespace.yaml` :

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: cambuse
```

`app/helm-release.yaml` (rien de personnel : tout est public) :

```yaml
apiVersion: helm.toolkit.fluxcd.io/v2
kind: HelmRelease
metadata:
  name: cambuse
  namespace: cambuse
spec:
  interval: 5m
  chart:
    spec:
      # renovate: registryUrl=oci://ghcr.io/fait-maison/helm
      chart: cambuse
      version: 1.0.0
      sourceRef:
        kind: HelmRepository
        name: fait-maison
        namespace: flux-system
      interval: 5m
  install:
    createNamespace: true
  # Les foyers et la bibliothèque de départ : dans le secret chiffré ci-dessous
  valuesFrom:
    - kind: Secret
      name: cambuse-valeurs
      valuesKey: values.yaml
  values:
    ingress:
      enabled: true
      className: traefik
      host: cambuse.${DOMAIN_0}
      tlsSecretName: cambuse-tls
      annotations:
        cert-manager.io/cluster-issuer: domain-0-le-prod
    # Le middleware forwardAuth d'Authelia déclaré par le HelmRelease de Traefik
    authelia:
      middleware: traefik-auth@kubernetescrd
    deconnexionUrl: https://auth.${DOMAIN_0}/logout?rd=https://cambuse.${DOMAIN_0}/
    postgres:
      instances: 1
      taille: 2Gi
      sauvegarde:
        active: true
        # En attendant un stockage S3 : un instantané Longhorn chaque nuit (voir § 5)
        methode: volumeSnapshot
        volumeSnapshotClass: longhorn-snapshot-vsc
    networkPolicy:
      traefik:
        namespaceSelector:
          kubernetes.io/metadata.name: traefik
        podSelector:
          app.kubernetes.io/name: traefik
```

`app/valeurs.secret.yaml`, **à chiffrer avec sops avant tout commit** (`sops -e -i valeurs.secret.yaml` : la règle `\.secret.ya?ml` de `.sops.yaml` chiffre `stringData`) :

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: cambuse-valeurs
  namespace: cambuse
type: Opaque
stringData:
  values.yaml: |
    foyers:
      - id: maison                 # clé interne du foyer, jamais affichée ; ne plus la changer
        depart: origine            # sème la bibliothèque ci-dessous au premier démarrage
        personnes:
          - identifiant: UID_LLDAP_1
            prenom: PRÉNOM_1
          - identifiant: UID_LLDAP_2
            prenom: PRÉNOM_2
    # Coller ici la ligne « depart: {…} » du fichier exports/depart.values.yaml
    # que Clémentine transmet en privé (npm run exporter-depart, hors du dépôt).
    depart: {}
```

Enfin, dans `clusters/main/kubernetes/apps/kustomization.yaml`, ajouter `- cambuse/ks.yaml`.

## 4. Retirer l'ancienne application

`veggie-planner` (l'ancienne version, chart `veggie-planner` 0.1.0) tourne sur `veggie-planner.${DOMAIN_0}` **sans Authelia devant**. La retirer : supprimer `- veggie-planner/ks.yaml` de `apps/kustomization.yaml` et le dossier `apps/veggie-planner/` ; Flux supprime la release (elle n'avait aucune donnée côté serveur).

## 5. Sauvegardes

- **Pour démarrer** (dans les values ci-dessus) : CloudNativePG prend chaque nuit (2 h UTC) un instantané du volume par la classe `longhorn-snapshot-vsc`. Il protège d'une erreur ou d'une corruption, pas de la perte du disque : avec une réplique Longhorn sur un seul nœud, il reste au même endroit. Les instantanés s'accumulent : en supprimer de temps en temps (`kubectl -n cambuse get backups`).
- **Ensuite, recommandé** : un stockage S3 hors du cluster (MinIO sur le TrueNAS, par exemple ; les variables `S3_*` de `clusterenv.yaml` sont prévues mais vides). Alors, dans les values :

```yaml
    postgres:
      sauvegarde:
        active: true
        methode: barmanObjectStore
        retention: "14d"
        barmanObjectStore:
          destinationPath: s3://${S3_BUCKET}-cambuse/
          endpointURL: ${S3_URL_MINIO}
          s3Credentials:
            accessKeyId: { name: cambuse-s3, key: ACCESS_KEY_ID }
            secretAccessKey: { name: cambuse-s3, key: ACCESS_SECRET_KEY }
```

avec un secret `cambuse-s3` (chiffré par sops) dans le namespace `cambuse`. Cela donne l'archivage continu et la restauration à n'importe quel instant des 14 derniers jours.

## 6. Avant de committer, à vérifier

- **Le domaine** : le middleware `auth` de Traefik renvoie vers `https://auth.abmania.org/` (écrit en dur), et Clémentine parle de `cambuse.ab-mania.org`. Confirmer que `${DOMAIN_0}` est le bon domaine ; les manifestes ci-dessus n'utilisent que la variable.
- **Les étiquettes des pods de Traefik**, pour la NetworkPolicy : `kubectl -n traefik get pods --show-labels`. Si ce n'est pas `app.kubernetes.io/name=traefik`, ajuster `networkPolicy.traefik.podSelector`. Sans cela, Traefik ne joint pas l'application (erreur 504).
- **Le DNS** : `cambuse.${DOMAIN_0}` doit pointer comme les autres sous-domaines (`TRAEFIK_IP`).
- **Le chart `cambuse` 1.0.0** existe sur `oci://ghcr.io/fait-maison/helm` (publié par la CI du dépôt `fait-maison/cambuse` au tag `v1.0.0`).

## 7. Après le déploiement, à vérifier

```bash
kubectl -n cambuse get helmrelease,cluster,pods,ingress,backup
kubectl -n cambuse logs deploy/cambuse | grep -i "semé\|foyer"
#   « Foyer « maison » semé avec la bibliothèque de /config/depart.json (23 recettes) »
```

- **Sans session** : `curl -sI https://cambuse.${DOMAIN_0}/` renvoie vers `auth.${DOMAIN_0}`, et `curl -s -H "Accept: application/json" -H "Remote-User: UID_LLDAP_1" https://cambuse.${DOMAIN_0}/api/moi` répond 401 (l'en-tête forgé ne passe pas).
- **Avec une session** (dans le navigateur) : `https://cambuse.${DOMAIN_0}/api/moi` donne la bonne personne et tout le foyer.
- **Le direct** : deux onglets ouverts, rayer un article dans l'un le raye dans l'autre ; un onglet laissé ouvert 10 minutes reste à jour.
- **Un redémarrage ne perd rien** : `kubectl -n cambuse rollout restart deploy/cambuse`, puis relire les recettes.
- **Le lendemain**, une sauvegarde `completed` : `kubectl -n cambuse get backups`.
- **Se déconnecter**, dans Foyer, mène à la déconnexion d'Authelia.

## En cas de souci

- Suspendre : `flux suspend helmrelease cambuse -n cambuse`.
- « Aucun foyer » : l'`uid` de la personne n'est pas dans `foyers` (le secret), ou le pod n'a pas redémarré depuis (un changement des foyers le redémarre de lui-même).
- Le pod redémarre en boucle au premier déploiement : il attend la base (jusqu'à 60 s) ; vérifier `kubectl -n cambuse get cluster` et les journaux de l'opérateur `cloudnative-pg`.
- Une bibliothèque de départ mal formée arrête le démarrage, message dans les journaux.
- Restaurer une sauvegarde : un nouveau `Cluster` CloudNativePG avec `bootstrap.recovery` sur la sauvegarde voulue, puis `postgres.existingSecret: <nouveau-cluster>-app` dans les values (procédure dans le `README.md` de `fait-maison/cambuse`).
