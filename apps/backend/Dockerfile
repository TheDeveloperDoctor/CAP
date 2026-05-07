# --- Build Stage ---
FROM node:20-alpine AS builder
WORKDIR /app
RUN apk add --no-cache python3 make g++ libstdc++
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY tsconfig.json tsconfig.build.json drizzle.config.ts ./
COPY src ./src
RUN npx tsc -p tsconfig.build.json

# --- Production deps only ---
FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache python3 make g++ libstdc++
COPY package.json package-lock.json* ./
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force

# --- Production Stage ---
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080 \
    DATABASE_PATH=/app/data/cap.db \
    MIGRATIONS_DIR=/app/drizzle
RUN apk add --no-cache wget libstdc++ && \
    addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=deps    --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/dist ./dist
COPY --chown=appuser:appgroup drizzle ./drizzle
COPY --chown=appuser:appgroup package.json ./
RUN mkdir -p /app/data && chown -R appuser:appgroup /app/data
USER appuser
EXPOSE 8080
VOLUME ["/app/data"]
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -q --spider http://localhost:8080/health || exit 1
CMD ["node", "dist/index.js"]
