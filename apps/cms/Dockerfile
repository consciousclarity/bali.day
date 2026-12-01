# Build from the repository root:  docker build -f apps/cms/Dockerfile .
FROM node:22-bookworm-slim AS deps
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/cms/package.json apps/cms/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace apps/cms --include-workspace-root=false --no-audit --no-fund

FROM deps AS build
COPY apps/cms apps/cms
ENV NEXT_TELEMETRY_DISABLED=1
# Placeholders only for the build; real values come from the runtime environment.
RUN PAYLOAD_SECRET=build-only DATABASE_URI=postgres://build:build@localhost:5432/build \
    npm run build -w apps/cms

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3001 HOSTNAME=0.0.0.0
RUN useradd --system --uid 1001 payload
COPY --from=build --chown=payload /repo/apps/cms/.next/standalone ./
COPY --from=build --chown=payload /repo/apps/cms/.next/static ./apps/cms/.next/static
RUN mkdir -p /app/apps/cms/media && chown payload /app/apps/cms/media
USER payload
WORKDIR /app/apps/cms
EXPOSE 3001
CMD ["node", "server.js"]
