# --- Stage 1: build the React (Vite) client -------------------------------
FROM node:22-alpine AS client-builder
WORKDIR /app/client

COPY client/package.json client/package-lock.json ./
RUN npm ci

COPY client/ ./

# Baked into the static bundle at build time. Leave empty (default) so the
# client calls the API via same-origin relative paths, since this image
# serves both the API and the built client from one Express process.
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# --- Stage 2: Express server + the built client as static files -----------
FROM node:22-alpine
WORKDIR /app

ENV NODE_ENV=production

COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

COPY server/ ./
COPY --from=client-builder /app/client/dist ./public

# Render sets $PORT and routes traffic to it; server.js already reads
# process.env.PORT. 5050 is just a sane local-run default/documentation.
EXPOSE 5050

CMD ["node", "server.js"]
