# Sur Caminantes V27.3: Nuxt SSR real en Node (no prerender estático).
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=80
COPY --from=build /app/.output/ ./.output/
EXPOSE 80
CMD ["node", ".output/server/index.mjs"]
