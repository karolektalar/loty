FROM oven/bun:1 AS base
WORKDIR /app

# Install Playwright dependencies
RUN apt-get update && apt-get install -y \
    libnss3 libnspr4 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 \
    libcups2 libdrm2 libxkbcommon0 libatspi2.0-0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 \
    libcairo2 libasound2 libwayland-client0 \
    && rm -rf /var/lib/apt/lists/*

# Copy workspace files
COPY package.json bun.lock* ./
COPY shared/package.json shared/
COPY backend/package.json backend/

# Install dependencies
RUN cd shared && bun install
RUN cd backend && bun install

# Install Playwright browsers
RUN cd backend && bunx playwright install chromium

# Copy source
COPY shared/ shared/
COPY backend/ backend/
COPY tsconfig.base.json ./

# Build shared
RUN cd shared && bun run build

WORKDIR /app/backend
CMD ["bun", "run", "src/index.ts"]
