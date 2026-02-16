#!/bin/bash

# Script de limpeza do monorepo Valinor
# Limpa node_modules, cache e arquivos de build

set -e

echo "🧹 Iniciando limpeza do monorepo Valinor..."
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contador de itens deletados
DELETED_COUNT=0

# Função para deletar com feedback
delete_if_exists() {
  if [ -e "$1" ]; then
    rm -rf "$1"
    echo -e "${GREEN}✓${NC} Deletado: $1"
    ((DELETED_COUNT++))
  fi
}

# Limpeza de node_modules (apenas raiz)
echo "${YELLOW}→ Removendo node_modules...${NC}"
delete_if_exists "node_modules"

# Limpeza de node_modules duplicados (se existirem)
delete_if_exists "backend/node_modules"
delete_if_exists "frontend/node_modules"

# Limpeza de dist e build
echo ""
echo "${YELLOW}→ Removendo arquivos de build...${NC}"
delete_if_exists "backend/dist"
delete_if_exists "frontend/dist"
delete_if_exists ".angular"
delete_if_exists "backend/.angular"
delete_if_exists "frontend/.angular"

# Limpeza de cache
echo ""
echo "${YELLOW}→ Removendo cache...${NC}"
delete_if_exists "coverage"
delete_if_exists "backend/coverage"
delete_if_exists "frontend/coverage"
delete_if_exists ".eslintcache"
delete_if_exists ".turbo"
delete_if_exists ".next"

# Limpeza de logs
echo ""
echo "${YELLOW}→ Removendo logs...${NC}"
delete_if_exists "logs"
delete_if_exists "npm-debug.log*"
delete_if_exists "yarn-debug.log*"
delete_if_exists "yarn-error.log*"

# Limpeza de testes Cypress
echo ""
echo "${YELLOW}→ Removendo artifacts de testes...${NC}"
delete_if_exists "frontend/cypress/videos"
delete_if_exists "frontend/cypress/screenshots"
delete_if_exists "frontend/cypress/downloads"

# Resumo
echo ""
echo "════════════════════════════════════════"
echo -e "${GREEN}✓ Limpeza concluída!${NC}"
echo "════════════════════════════════════════"
echo "Total de itens deletados: ${DELETED_COUNT}"
echo ""
echo "💡 Próximo passo: npm install"
echo ""
