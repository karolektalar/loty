# Stage 1: Install dependencies and build
FROM oven/bun:1 AS builder

WORKDIR /app

# Copy workspace config and lockfile
COPY package.json bun.lock ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/

# Install all dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY shared/ shared/
COPY backend/ backend/
COPY frontend/ frontend/
COPY tsconfig.base.json ./

# Build shared package
RUN cd shared && bun run build

# Build frontend
RUN cd frontend && bun run build

# Stage 2: Production runtime
FROM oven/bun:1

WORKDIR /app

# Install Playwright dependencies (Chromium)
RUN apt-get update && \
    bunx playwright install --with-deps chromium && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Copy workspace config (bun requires all workspace entries)
COPY package.json bun.lock ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/

# Install dependencies
RUN bun install --frozen-lockfile

# Copy built shared package
COPY --from=builder /app/shared/dist shared/dist

# Copy backend source (runs with bun, no build needed)
COPY backend/src backend/src
COPY backend/drizzle.config.ts backend/

# Copy built frontend
COPY --from=builder /app/frontend/dist frontend/dist

ENV NODE_ENV=production
ENV PORT=3111

EXPOSE 3111

# Run migrations then start the server
CMD ["sh", "-c", "cd backend && bun run src/db/migrate.ts && bun run src/index.ts"]
