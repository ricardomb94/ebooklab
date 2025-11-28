### ----------- BUILD STAGE -----------
FROM node:20-bookworm-slim AS builder
WORKDIR /app

# Update system packages + install build tools
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends \
        python3 \
        build-essential \
        ca-certificates \
        zlib1g \
        libpam-modules \
        libpam-modules-bin \
        libpam-runtime \
        libpam0g \
    && rm -rf /var/lib/apt/lists/*

# Copy package files and install deps
COPY package*.json ./
RUN npm ci --silent

# Copy source and build
COPY . .
RUN npm run build

# Remove devDependencies to keep only production deps
RUN npm prune --production



### ----------- RUNNER STAGE -----------
FROM node:20-bookworm-slim AS runner
WORKDIR /app

# Update system packages and patch critical libs
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        zlib1g \
        libpam-modules \
        libpam-modules-bin \
        libpam-runtime \
        libpam0g \
    && rm -rf /var/lib/apt/lists/*

# Environment
ENV NODE_ENV=production
ENV PORT=3001

# Copy production build & deps from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

EXPOSE 3001

# Use built-in non-root user
USER node

CMD ["node", "dist/main"]
