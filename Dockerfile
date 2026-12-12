# Une seule image Node (ADR 0008) : Fastify sert l'API, le flux SSE et le build de app/.
# Les tests, qui demandent une base PostgreSQL, tournent dans la CI avant la construction.

FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS construction
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run jetons && npm run build && npm prune --omit=dev

# L'exécution : Node seul, sans shell, sans npm, sans gestionnaire de paquets (distroless,
# Debian 13) : aucune vulnérabilité haute ou critique connue au 12 décembre 2026, contre 47 pour
# node:24-bookworm-slim (audit de sécurité, docs/audit-securite.md). Épinglée par empreinte ;
# l'utilisateur est « nonroot » (65532), le point d'entrée est node.
FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --from=construction /app/package.json ./
COPY --from=construction /app/node_modules ./node_modules
COPY --from=construction /app/serveur ./serveur
COPY --from=construction /app/regles ./regles
COPY --from=construction /app/design-system/js ./design-system/js
COPY --from=construction /app/dist ./dist
EXPOSE 8080
CMD ["serveur/index.js"]
