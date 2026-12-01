# Build from the repository root:  docker build -f apps/web/Dockerfile .
FROM node:22-bookworm-slim AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/cms/package.json apps/cms/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace apps/web --include-workspace-root=false --no-audit --no-fund
COPY apps/web apps/web
RUN npm run build -w apps/web && npm prune --omit=dev --workspace apps/web

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
RUN useradd --system --uid 1001 web
COPY --from=build --chown=web /repo/node_modules ./node_modules
COPY --from=build --chown=web /repo/apps/web/dist ./dist
COPY --from=build --chown=web /repo/apps/web/package.json ./
USER web
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]
