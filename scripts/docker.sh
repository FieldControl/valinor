#!/bin/bash

# Script de Deploy e Desenvolvimento com Docker
# Use: ./scripts/docker.sh start|stop|logs|build

set -e

COLOR_RED='\033[0;31m'
COLOR_GREEN='\033[0;32m'
COLOR_YELLOW='\033[1;33m'
COLOR_BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função de log
log() {
    echo -e "${COLOR_BLUE}[$(date +'%H:%M:%S')]${NC} $1"
}

log_success() {
    echo -e "${COLOR_GREEN}✓${NC} $1"
}

log_error() {
    echo -e "${COLOR_RED}✗${NC} $1"
}

log_warning() {
    echo -e "${COLOR_YELLOW}⚠${NC} $1"
}

# Verificar se Docker está instalado
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker não está instalado. Instale em: https://docker.com"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose não está instalado."
        exit 1
    fi
    
    log_success "Docker e Docker Compose encontrados"
}

# Criar arquivo .env se não existir
setup_env() {
    if [ ! -f .env ]; then
        log_warning "Arquivo .env não encontrado"
        log "Copiando .env.example para .env"
        cp .env.example .env
        log_warning "Atualize .env com suas configurações!"
    fi
}

# Iniciar serviços
start() {
    log "Iniciando serviços..."
    check_docker
    setup_env
    
    docker-compose down 2>/dev/null || true
    docker-compose up -d
    
    log "Aguardando serviços iniciarem..."
    sleep 5
    
    if docker-compose ps | grep -q "postgres.*healthy"; then
        log_success "PostgreSQL está pronto"
    else
        log_warning "PostgreSQL ainda iniciando..."
    fi
    
    if docker-compose ps | grep -q "backend.*healthy"; then
        log_success "Backend está pronto em http://localhost:3000"
        log_success "Health check em http://localhost:3000/health"
    else
        log_warning "Backend ainda iniciando..."
    fi
    
    log_success "Frontend em http://localhost:4200"
    log_success "Nginx em http://localhost:80"
    
    log "\nPara ver logs:"
    log "  docker-compose logs -f backend"
    log "  docker-compose logs -f frontend"
    log "  docker-compose logs -f postgres"
}

# Parar serviços
stop() {
    log "Parando serviços..."
    docker-compose down
    log_success "Serviços parados"
}

# Remover tudo (limpeza completa)
clean() {
    log_warning "Limpando volumes, imagens e containers..."
    docker-compose down -v
    docker system prune -f
    log_success "Limpeza concluída"
}

# Ver logs
logs() {
    SERVICE=${2:-backend}
    docker-compose logs -f "$SERVICE"
}

# Build imagens
build() {
    log "Buildando imagens Docker..."
    docker-compose build --no-cache
    log_success "Build concluído"
}

# Executar migrations no banco
migrate() {
    log "Executando migrations do banco de dados..."
    docker-compose exec backend npm run migration:run
    log_success "Migrations executadas"
}

# Seed do banco
seed() {
    log "Populando banco de dados com dados de teste..."
    docker-compose exec backend npm run seed
    log_success "Seed concluído"
}

# Health check
health() {
    log "Verificando saúde dos serviços..."
    
    echo ""
    log_success "Tentando conectar aos serviços..."
    
    # Backend
    if curl -s http://localhost:3000/health | grep -q "OK"; then
        log_success "Backend: OK (http://localhost:3000)"
    else
        log_error "Backend: Sem resposta"
    fi
    
    # Frontend
    if curl -s http://localhost:4200 | grep -q "html"; then
        log_success "Frontend: OK (http://localhost:4200)"
    else
        log_error "Frontend: Sem resposta"
    fi
    
    # Postgres
    if docker-compose exec -T postgres pg_isready -U valinor &>/dev/null; then
        log_success "PostgreSQL: OK"
    else
        log_error "PostgreSQL: Sem resposta"
    fi
    
    # Nginx
    if curl -s http://localhost | grep -q "html"; then
        log_success "Nginx: OK (http://localhost)"
    else
        log_error "Nginx: Sem resposta"
    fi
    
    echo ""
}

# Acessar shell do backend
shell_backend() {
    log "Acessando shell do backend..."
    docker-compose exec backend sh
}

# Acessar shell do banco de dados
shell_db() {
    log "Acessando psql..."
    docker-compose exec postgres psql -U valinor -d valinor_db
}

# Exibir ajuda
help() {
    cat << EOF
${COLOR_BLUE}Valinor Docker Helper${NC}

Uso: ./scripts/docker.sh [COMANDO] [OPTIONS]

COMANDOS:
  start       Inicia todos os serviços (padrão)
  stop        Para os serviços
  clean       Remove volumes, imagens e containers
  build       Rebuild das imagens Docker
  logs        Ver logs (default: backend)
  migrate     Executar migrations do banco
  seed        Executar seed no banco
  health      Verificar saúde de todos os serviços
  shell-be    Acessar shell do backend
  shell-db    Acessar psql do banco de dados
  help        Mostrar esta mensagem

EXEMPLOS:
  ./scripts/docker.sh start
  ./scripts/docker.sh logs backend
  ./scripts/docker.sh logs frontend
  ./scripts/docker.sh logs postgres
  ./scripts/docker.sh clean
  ./scripts/docker.sh health

URLS LOCAIS:
  Frontend:    http://localhost:4200
  Backend API: http://localhost:3000
  Backend ID.: http://localhost:3000/health
  Nginx:       http://localhost:80

DOCUMENTAÇÃO:
  Docker:      https://docs.docker.com
  Compose:     https://docs.docker.com/compose
  Veja DEPLOYMENT.md para deployment en AWS

EOF
}

# Main
COMMAND=${1:-start}

case $COMMAND in
    start)
        start
        ;;
    stop)
        stop
        ;;
    clean)
        clean
        ;;
    build)
        build
        ;;
    logs)
        logs "$@"
        ;;
    migrate)
        migrate
        ;;
    seed)
        seed
        ;;
    health)
        health
        ;;
    shell-be)
        shell_backend
        ;;
    shell-db)
        shell_db
        ;;
    help|--help|-h)
        help
        ;;
    *)
        log_error "Comando desconhecido: $COMMAND"
        help
        exit 1
        ;;
esac
