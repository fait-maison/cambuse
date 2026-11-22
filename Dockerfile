# Une seule image Node (ADR 0008) : Fastify sert l'API, le flux SSE et le build de app/.
# Les tests, qui demandent une base PostgreSQL, tournent dans la CI avant la construction.

FROM node:24-bookworm-slim AS construction
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run jetons && npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --from=construction /app/package.json ./
COPY --from=construction /app/node_modules ./node_modules
COPY --from=construction /app/serveur ./serveur
COPY --from=construction /app/regles ./regles
COPY --from=construction /app/design-system/js ./design-system/js
COPY --from=construction /app/dist ./dist
USER node
EXPOSE 8080
CMD ["node", "serveur/index.js"]
