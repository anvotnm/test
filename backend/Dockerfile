# AI Coding
# Base image with pnpm enabled via corepack
FROM node:lts-slim AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

# --- Build stage: install all deps + compile TypeScript ---
FROM base AS dist
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . ./
RUN pnpm run build:prod

# --- Production dependencies stage ---
FROM base AS node_modules
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod --ignore-scripts

# --- Final runtime image ---
FROM node:lts-slim

ARG PORT=3000

ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=1024"

RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app

COPY --from=dist /app/dist ./dist
COPY --from=node_modules /app/node_modules ./node_modules
COPY package.json ./

EXPOSE $PORT

CMD ["node", "dist/main.js"]
