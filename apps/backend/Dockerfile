# base
FROM node:23-alpine AS base
WORKDIR /app

# pnpm
FROM base AS pnpm

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

COPY . .

RUN corepack enable
RUN pnpm dlx turbo prune @hunto/backend --docker

# prod-deps
FROM pnpm AS prod-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile --ignore-scripts

## build
FROM pnpm AS build
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
RUN pnpm run build
RUN pnpm --filter @hunto/backend migration:generate

## runtime
FROM base AS runtime

COPY --from=build /app/apps /app/apps
COPY --from=build /app/packages /app/packages
COPY --from=prod-deps /app/node_modules /app/node_modules

RUN apk add --no-cache curl

CMD ["pnpm", "run", "start"]
