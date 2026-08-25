
FROM node:22-bookworm-slim AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci


FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

RUN npm run typecheck


FROM node:22-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=build /app/src ./src

RUN mkdir -p /app/projects \
    /app/exports \
    /app/storage/cache \
    /app/storage/logs \
    /app/storage/snapshots

RUN useradd \
    --system \
    --uid 10001 \
    flutterforge

RUN chown -R flutterforge:flutterforge /app

USER flutterforge

EXPOSE 4000

CMD ["node", "--import", "tsx", "src/server.ts"]
