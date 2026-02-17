# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar arquivos de dependência
COPY package*.json ./
COPY frontend/package*.json ./frontend/

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY frontend ./frontend

# Build da aplicação Angular
WORKDIR /app/frontend
RUN npm run build

# Stage 2: Nginx (Servir aplicação estática)
FROM nginx:alpine

# Copiar config nginx customizado
COPY nginx.conf /etc/nginx/nginx.conf

# Copiar arquivos buildados do stage anterior
COPY --from=builder /app/frontend/dist/browser /usr/share/nginx/html

# Criar usuário nginx padrão (já existe)
RUN chmod -R 755 /usr/share/nginx/html

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

# Expor porta
EXPOSE 80

# Iniciar nginx
CMD ["nginx", "-g", "daemon off;"]
