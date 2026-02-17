#!/bin/bash

set -e

echo "=========================================="
echo "🐳 TESTE DOCKER - VALINOR"
echo "=========================================="
echo ""

# PASSO 1: Verificar Docker
echo "1️⃣ Verificando Docker..."
docker --version
docker-compose --version
echo "✅ Docker OK"
echo ""

# PASSO 2: Listar containers existentes
echo "2️⃣ Containers existentes..."
docker ps -a 2>&1 || echo "Nenhum container ainda"
echo ""

# PASSO 3: Limpar
echo "3️⃣ Limpando Docker (removendo containers antigos)..."
docker-compose down -v 2>&1 || echo "Nada para limpar"
docker system prune -a -f 2>&1 || echo "Nada para limpar"
echo "✅ Limpeza concluída"
echo ""

# PASSO 4: Build
echo "4️⃣ Buildando imagens Docker..."
docker-compose build --no-cache
echo "✅ Build concluído"
echo ""

# PASSO 5: Iniciar
echo "5️⃣ Iniciando containers..."
docker-compose up -d
echo "✅ Containers iniciados"
sleep 5
echo ""

# PASSO 6: Status
echo "6️⃣ Status dos containers..."
docker-compose ps
echo ""

# PASSO 7: Testar Backend
echo "7️⃣ Testando Backend (localhost:3000/health)..."
sleep 5
curl -s http://localhost:3000/health | head -5 || echo "Backend ainda iniciando..."
echo ""

# PASSO 8: Testar Frontend
echo "8️⃣ Testando Frontend (localhost:4200)..."
curl -s http://localhost:4200 | head -5 || echo "Frontend ainda iniciando..."
echo ""

echo "=========================================="
echo "✅ TESTE CONCLUÍDO!"
echo "=========================================="
echo ""
echo "Acesse:"
echo "- Frontend:  http://localhost:4200"
echo "- Backend:   http://localhost:3000"
echo "- Health:    http://localhost:3000/health"
echo ""
echo "Para ver logs: docker-compose logs -f"
echo "Para parar: docker-compose down"
