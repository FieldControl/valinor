# 🤝 Guia de Contribuição

Obrigado por querer contribuir! Este guia ajudará você a entender como contribuir para o projeto Kanban.

---

## 📋 Índice

1. [Código de Conduta](#código-de-conduta)
2. [Como Começar](#como-começar)
3. [Fluxo de Desenvolvimento](#fluxo-de-desenvolvimento)
4. [Padrões de Código](#padrões-de-código)
5. [Commits](#commits)
6. [Pull Requests](#pull-requests)
7. [Testes](#testes)
8. [Documentação](#documentação)

---

## 🎯 Código de Conduta

Por favor, respeite todos os membros da comunidade e mantenha uma comunicação construtiva e respeitosa.

---

## 🚀 Como Começar

### 1. Fork o Repositório

```bash
git clone <seu-repositorio-forkado>
cd valinor
```

### 2. Criar uma Branch para sua Feature

```bash
git checkout -b feat/sua-feature
# ou
git checkout -b fix/seu-bug
```

### 3. Instalar Dependências

```bash
npm install
```

### 4. Criar sua Feature

Veja [Fluxo de Desenvolvimento](#fluxo-de-desenvolvimento) abaixo.

---

## 🔄 Fluxo de Desenvolvimento

### Adicionando uma Nova Feature

#### Passo 1: Criar Entidade (Backend)

```bash
# backend/src/entities/seu-entity.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class SeuEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Passo 2: Criar DTO

```bash
# backend/src/dto/seu-entity.dto.ts
import { IsString, IsOptional } from 'class-validator';

export class CreateSeuEntityDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateSeuEntityDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
```

#### Passo 3: Criar Service

```bash
# backend/src/seu-entity/seu-entity.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SeuEntity } from '../entities/seu-entity.entity';
import { CreateSeuEntityDto, UpdateSeuEntityDto } from '../dto/seu-entity.dto';

@Injectable()
export class SeuEntityService {
  constructor(
    @InjectRepository(SeuEntity)
    private repository: Repository<SeuEntity>,
    private kanbanGateway: KanbanGateway,
  ) {}

  async create(dto: CreateSeuEntityDto): Promise<SeuEntity> {
    const entity = this.repository.create(dto);
    const result = await this.repository.save(entity);
    this.kanbanGateway.emitSeuEntityCreated(result);
    return result;
  }

  async findAll(): Promise<SeuEntity[]> {
    return this.repository.find();
  }

  async findOne(id: string): Promise<SeuEntity> {
    const entity = await this.repository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`SeuEntity ${id} não encontrado`);
    }
    return entity;
  }

  async update(id: string, dto: UpdateSeuEntityDto): Promise<SeuEntity> {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    const result = await this.repository.save(entity);
    this.kanbanGateway.emitSeuEntityUpdated(result);
    return result;
  }

  async delete(id: string): Promise<{ message: string }> {
    const entity = await this.findOne(id);
    await this.repository.remove(entity);
    this.kanbanGateway.emitSeuEntityDeleted(id);
    return { message: `SeuEntity ${id} foi deletado` };
  }
}
```

#### Passo 4: Criar Controller

```bash
# backend/src/seu-entity/seu-entity.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SeuEntityService } from './seu-entity.service';
import { CreateSeuEntityDto, UpdateSeuEntityDto } from '../dto/seu-entity.dto';

@Controller('seu-entity')
export class SeuEntityController {
  constructor(private readonly service: SeuEntityService) {}

  @Post()
  create(@Body() dto: CreateSeuEntityDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSeuEntityDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
```

#### Passo 5: Criar Module

```bash
# backend/src/seu-entity/seu-entity.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeuEntity } from '../entities/seu-entity.entity';
import { SeuEntityService } from './seu-entity.service';
import { SeuEntityController } from './seu-entity.controller';
import { KanbanGatewayModule } from '../kanban-gateway.module';

@Module({
  imports: [TypeOrmModule.forFeature([SeuEntity]), KanbanGatewayModule],
  controllers: [SeuEntityController],
  providers: [SeuEntityService],
  exports: [SeuEntityService],
})
export class SeuEntityModule {}
```

#### Passo 6: Adicionar WebSocket Events (Opcional)

```bash
# backend/src/kanban.gateway.ts
@WebSocketGateway(...)
export class KanbanGateway {
  emitSeuEntityCreated(data: any) {
    this.server.emit('seu-entity:created', data);
  }

  emitSeuEntityUpdated(data: any) {
    this.server.emit('seu-entity:updated', data);
  }

  emitSeuEntityDeleted(id: string) {
    this.server.emit('seu-entity:deleted', { id });
  }
}
```

#### Passo 7: Criar Frontend Service

```bash
# frontend/src/app/services/seu-entity.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SeuEntityService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/seu-entity`;

  create(data: any): Observable<any> {
    return this.http.post(this.baseUrl, data);
  }

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  getOne(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  update(id: string, data: any): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}
```

#### Passo 8: Criar Componentes Angular

```bash
# frontend/src/app/components/seu-entity/seu-entity.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SeuEntityService } from '../../services/seu-entity.service';

@Component({
  selector: 'app-seu-entity',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seu-entity.component.html',
  styleUrls: ['./seu-entity.component.scss'],
})
export class SeuEntityComponent implements OnInit {
  private service = inject(SeuEntityService);
  entities$ = this.service.getAll();

  ngOnInit() {
    // Carregar dados
  }
}
```

---

## 📝 Padrões de Código

### Backend (NestJS)

#### Nomenclatura
- Classes: `PascalCase` (ex: `BoardsService`)
- Métodos: `camelCase` (ex: `createBoard`)
- Constantes: `UPPER_SNAKE_CASE` (ex: `DEFAULT_PAGE_SIZE`)
- Arquivos: `kebab-case.ts` (ex: `boards.service.ts`)

#### Estrutura de Classes

```typescript
@Injectable()
export class ExampleService {
  constructor(
    @InjectRepository(ExampleEntity)
    private repository: Repository<ExampleEntity>,
    private dependencyService: DependencyService,
  ) {}

  async create(dto: CreateExampleDto): Promise<ExampleEntity> {
    // Validar
    this.validateInput(dto);
    
    // Executar
    const entity = this.repository.create(dto);
    return this.repository.save(entity);
  }

  private validateInput(dto: CreateExampleDto): void {
    // Lógica de validação
  }
}
```

### Frontend (Angular)

#### Nomenclatura
- Classes: `PascalCase` (ex: `BoardComponent`)
- Métodos: `camelCase` (ex: `loadBoards`)
- Properties: `camelCase` (ex: `boards$`)
- Estático: `UPPER_SNAKE_CASE` (ex: `DEFAULT_RETRY_COUNT`)
- Arquivos: `kebab-case.ts` (ex: `board.component.ts`)

#### Estrutura de Componentes

```typescript
@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrls: ['./example.component.scss'],
})
export class ExampleComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  constructor(private service: ExampleService) {}

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData() {
    this.service.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        // Usar data
      });
  }
}
```

---

## 💾 Commits

### Mensagem de Commit

Siga o [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

#### Tipos

- `feat`: Nova feature
- `fix`: Correção de bug
- `docs`: Mudanças em documentação
- `style`: Formatação, missing semicolons, etc
- `refactor`: Refatorações sem adicionar features
- `perf`: Melhorias de performance
- `test`: Adição ou atualização de testes
- `chore`: Mudanças em build, dependências, etc

#### Exemplos

```bash
git commit -m "feat(board): adicionar draggable columns"
git commit -m "fix(api): corrigir validação de title vazio"
git commit -m "docs: atualizar guia de setup"
git commit -m "refactor(service): simplificar lógica de criação"
git commit -m "test: adicionar testes para BoardComponent"
```

---

## 🔀 Pull Requests

### Antes de Fazer PR

1. **Atualize sua branch**
   ```bash
   git fetch origin
   git rebase origin/master
   ```

2. **Rode os testes**
   ```bash
   npm run test
   npm run test:cov
   ```

3. **Verifique linting**
   ```bash
   npm run lint
   ```

4. **Build deve passar**
   ```bash
   npm run build -w backend
   npm run build -w frontend
   ```

### Título e Descrição da PR

Use título descritivo seguindo Conventional Commits:

```
[feat] Adicionar sincronização em tempo real para cards

## Descrição
Implementa Socket.io para sincronizar movimentação de cards entre usuários em tempo real.

## Mudanças
- Criar KanbanGateway com eventos de card:moved
- Integrar listeners no CardComponent
- Adicionar testes E2E

## Como testar
1. Abrir board em 2 abas
2. Mover card em uma aba
3. Verificar se atualiza na outra aba

## Checklist
- [x] Testes passando
- [x] Documentação atualizada
- [x] Sem console.log em produção
```

---

## ✅ Testes

### Testes Unitários

```typescript
describe('ExampleService', () => {
  let service: ExampleService;
  let repository: Repository<ExampleEntity>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ExampleService, { provide: getRepositoryToken(ExampleEntity), useValue: mockRepository }],
    }).compile();

    service = module.get(ExampleService);
    repository = module.get(getRepositoryToken(ExampleEntity));
  });

  it('deve criar uma entidade', async () => {
    const dto = { title: 'Test' };
    const expected = { id: '1', title: 'Test' };
    
    jest.spyOn(repository, 'create').mockReturnValue(expected as any);
    jest.spyOn(repository, 'save').mockResolvedValue(expected as any);

    const result = await service.create(dto);

    expect(result).toEqual(expected);
  });
});
```

### Rodar Testes

```bash
# Todos os testes
npm run test

# Com cobertura
npm run test:cov

# Watch mode
npm run test -- --watch

# E2E
npm run e2e
```

### Cobertura Mínima Esperada

- **Backend**: 80%
- **Frontend**: 80%

---

## 📚 Documentação

### Comentários de Código

Use comentários JSDoc para funções públicas:

```typescript
/**
 * Cria um novo board
 * @param createBoardDto - Dados do board
 * @returns O board criado
 * @throws BadRequestException se título vazio
 */
async create(createBoardDto: CreateBoardDto): Promise<BoardEntity> {
  // ...
}
```

### Documentação em Markdown

- Mantenha [ARCHITECTURE.md](ARCHITECTURE.md) atualizado
- Documente mudanças em [API.md](API.md)
- Adicione guias em [SETUP.md](SETUP.md) se necessário

---

## 🐛 Reportando Bugs

Use a template do GitHub Issues:

```markdown
## Descrição
[Descrição clara do bug]

## Passos para Reproduzir
1. [Primeiro passo]
2. [Segundo passo]
3. [...]

## Comportamento Esperado
[O que deveria acontecer]

## Comportamento Atual
[O que está acontecendo]

## Screenshots
[Se aplicável]

## Ambiente
- OS: [ex: macOS 12.1]
- Node: [ex: v18.12.0]
- npm: [ex: v9.1.0]
```

---

## 💡 Sugestões de Features

Abra uma issue com:

```markdown
## Descrição
[Descrição clara da feature]

## Motivação
[Por que isso seria útil?]

## Exemplos de Uso
[Como seria usado?]
```

---

## 📞 Dúvidas?

- Abra uma issue com a tag `question`
- Consulte a documentação em [README.md](README.md)
- Veja exemplos em commits anteriores

---

## 🙏 Obrigado!

Sua contribuição é valiosa e ajuda a melhorar o projeto!
