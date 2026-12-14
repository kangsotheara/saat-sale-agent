FROM node:24-bookworm-slim AS frontend
WORKDIR /srv
COPY package*.json ./
RUN npm ci
COPY build.mjs ./
COPY src ./src
COPY public ./public
COPY web ./web
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /srv
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/* \
 && npm install --no-save --ignore-scripts pg@8.16.3 && mkdir -p /srv/.private && chown node:node /srv/.private
COPY --from=frontend /srv/dist ./dist
COPY package.json ./
COPY web ./web
COPY server ./server
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 MEDIA_DIR=/srv/.private/objects
USER node
EXPOSE 3000
CMD ["node","server/node.ts"]
