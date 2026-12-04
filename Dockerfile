# Stage 1: Build do Frontend (React + Vite)
FROM node:22-slim AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Runtime de Produção (Express + Estáticos)
FROM node:22-slim
WORKDIR /app/server

ENV NODE_ENV=production
ENV PORT=8080

COPY server/package*.json ./
RUN npm ci --omit=dev

COPY server/ ./
COPY --from=frontend-builder /app/client/dist /app/client/dist

EXPOSE 8080
CMD ["node", "index.js"]