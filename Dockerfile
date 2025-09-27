FROM node:22-slim as builder

WORKDIR /app
COPY package*.json ./
RUN npm install
# RUN npm ci
COPY . .
RUN npm run build

# FROM node:22-slim

# WORKDIR /app
# COPY package*.json ./
# RUN npm ci --only=production
# COPY --from=builder /app/dist ./dist
# COPY --from=builder /app/src/migrations ./src/migrations

# ENV NODE_ENV=production
RUN useradd -r -u 1001 -g root appuser
USER appuser

EXPOSE 3000

CMD ["node", "dist/index.js"]