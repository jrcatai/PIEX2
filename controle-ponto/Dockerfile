# Etapa 1: Build do Frontend (React)
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Etapa 2: Backend (Node.js + SQLite) + Frontend compilado
FROM node:20-alpine
WORKDIR /app/backend

# Dependências para compilar o sqlite3 caso necessário
RUN apk add --no-cache python3 make g++

COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/ ./

# Copia os arquivos gerados pelo React para a pasta public do backend
COPY --from=frontend-builder /app/frontend/dist ./public

# Cria pasta para persistência do banco SQLite
RUN mkdir -p /app/data
ENV DB_PATH=/app/data/ponto.db
ENV PORT=3001

EXPOSE 3001
CMD ["npm", "start"]