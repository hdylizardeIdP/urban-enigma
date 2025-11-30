# Multi-stage Dockerfile for Hearth & Home

# ======================
# Build stage - Frontend
# ======================
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY frontend/package*.json ./frontend/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm ci --workspace=shared --workspace=frontend

# Copy source
COPY shared ./shared
COPY frontend ./frontend

# Build
ENV NODE_ENV=production
RUN npm run build --workspace=shared
RUN npm run build --workspace=frontend

# ======================
# Build stage - Backend
# ======================
FROM node:20-alpine AS backend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm ci --workspace=shared --workspace=backend

# Copy source
COPY shared ./shared
COPY backend ./backend

# Build
ENV NODE_ENV=production
RUN npm run build --workspace=shared
RUN npm run build --workspace=backend

# ======================
# Production stage
# ======================
FROM node:20-alpine AS production

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY shared/package*.json ./shared/
RUN npm ci --workspace=shared --workspace=backend --omit=dev

# Copy built files
COPY --from=backend-builder /app/backend/dist ./backend/dist
COPY --from=backend-builder /app/shared/dist ./shared/dist
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Create uploads directory
RUN mkdir -p uploads

# Set environment
ENV NODE_ENV=production
ENV PORT=4000

# Expose port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

# Start server
CMD ["node", "backend/dist/index.js"]
