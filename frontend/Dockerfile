FROM node:22-bookworm-slim AS build

WORKDIR /workspace

ENV CI=true
ENV LEFTHOOK=0

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps ./apps
COPY packages ./packages

ARG VITE_WEB_API_BASE_URL=/api
ENV VITE_WEB_API_BASE_URL=${VITE_WEB_API_BASE_URL}

RUN pnpm install --frozen-lockfile
RUN pnpm --filter web build

FROM caddy:2.8-alpine

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /workspace/apps/web/dist /usr/share/caddy

EXPOSE 80

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]