# Stage 1: Build
FROM node:18-alpine AS builder

# Definir diretório de trabalho
WORKDIR /app/frontend

# Copiar arquivos de dependência
COPY frontend/package*.json ./

# Instalar dependências
RUN npm install

# Copiar código fonte
COPY frontend ./

# Build da aplicação Angular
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
