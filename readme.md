# PetShop — Frontend · Prova 2

## Integrantes

| Nome | RA | GitHub |
|------|----|--------|
| Felipe Damasceno | 6325128 | — |
| Leonardo Contini | 6325054 | — |
| Carollini Godoy | 3925000 | — |

### Quem fez o quê

| Pessoa | Responsabilidade principal |
|--------|---------------------------|
| Felipe Damasceno | `_websocket.js`, Events (chat), Worker `save-message`, View V9 (Chat) |
| Leonardo Contini | Docker, Nginx, Prometheus, Grafana, MCP, `_mcp.js`, Views V1–V2 |
| Carollini Godoy | `_web.js`, API REST, Models, Commands, Elasticsearch, Redis, Views V3–V8 |

---

## Como subir do zero

### 1. Pré-requisito

Docker instalado e rodando.

### 2. Clonar e configurar o `.env`

```sh
git clone <url-do-repositorio>
cd projeto-petshop
cp .env.example .env
# Edite .env e defina senhas para POSTGRES_PASSWORD, JWT_SECRET,
# ADMIN_PASSWORD, RABBITMQ_PASSWORD e GRAFANA_PASSWORD
```

### 3. Subir todos os containers

```sh
docker compose up -d --build
```

Aguarde os serviços ficarem saudáveis (Postgres, RabbitMQ e Elasticsearch levam alguns segundos).

### 4. Migrations, seed e reindexação

```sh
# Cria todas as tabelas (users, addresses, pets, products, orders,
# order_items, rooms, user_rooms, chat_messages) e o usuário admin
docker compose --profile cli run --rm nodecommand migrate

# Popula dados de teste
docker compose --profile cli run --rm nodecommand seed

# Indexa produtos e usuários no Elasticsearch via RabbitMQ + worker
docker compose --profile cli run --rm nodecommand reindex
```

### 5. Acessar a aplicação

| Serviço | URL |
|---------|-----|
| Aplicação (Nginx) | http://localhost:8080 |
| Swagger | http://localhost:8080/docs |
| Grafana | http://localhost:3030 |
| RabbitMQ (painel) | http://localhost:15672 |
| MCP | http://localhost:3010/mcp |

### Usuários de teste

| E-mail | Senha | Papel |
|--------|-------|-------|
| `user1@seed.com` | `senha123` | user |
| `user2@seed.com` | `senha123` | user |
| `admin@petshop.local` | valor de `ADMIN_PASSWORD` no `.env` | admin |

---

## Arquitetura resumida

```
Navegador
   │
   ▼
Nginx :8080  ──────────────────────────────────────────────────
   │  /api/      →  nodeweb  :3000     (HTTP REST, edge+data)
   │  /socket.io →  nodewebsocket :3001 (WS, edge+data)
   │  /*         →  public-volume (assets gerados pelo Vite)
   │
   │  :3010  →  nodemcp  (MCP, edge+data)
   │  :3030  →  grafana  (edge+data)

data-network (não alcançada pelo host):
  postgres · redis · elasticsearch · rabbitmq · prometheus
  nodeworker-save-message · nodeworker-sync-elastic · nodecommand
```

Diagramas completos: [`docs/modelo.md`](docs/modelo.md) · [`docs/arquitetura.md`](docs/arquitetura.md)

---

## Entidades e relações

| Entidade | Tabela | Papel |
|----------|--------|-------|
| User | `users` | usuário/cliente, bcrypt, picture |
| Address | `addresses` | endereço — 1:N com User |
| Pet | `pets` | pet — 1:N com User |
| Product | `products` | catálogo da loja, indexado no Elastic |
| Order | `orders` | pedido — 1:N com User |
| OrderItem | `order_items` | **pivô N:N** Order ↔ Product |
| Room | `rooms` | sala de chat |
| UserRoom | `user_rooms` | **pivô N:N** User ↔ Room |
| ChatMessage | `chat_messages` | mensagem do chat |

- **Relação 1:N**: `users → addresses`, `users → pets`, `users → orders`
- **Relação N:N com pivô**: `orders ↔ products` via `order_items`; `users ↔ rooms` via `user_rooms`
- **Upload de imagem**: `users.picture` — rotas `POST /me/image` e `GET /me/image`

---

## Servidores e portas publicadas

| Container | Porta publicada | Justificativa |
|-----------|----------------|---------------|
| nginx | 8080 | único ponto de entrada HTTP |
| grafana | 3030 (`GRAFANA_PORT`) | painel de observabilidade |
| nodemcp | 3010 (`MCP_PORT`) | harness/IA precisa alcançar |
| rabbitmq | 15672 | painel de gerenciamento para evidência dos workers; porta AMQP 5672 **não** publicada |

**Postgres, Redis e Elasticsearch não têm `ports:` — só a `data-network` os alcança.**

---

## Prova de cada servidor

### Workers — logs das filas

```sh
docker compose logs nodeworker-save-message
docker compose logs nodeworker-sync-elastic
```

Envie uma mensagem no Chat (V9) e confirme no log do `nodeworker-save-message`:
```
[worker:save-message] processando {"id_room":1,"id_user":1,"text":"..."}
[worker:save-message] concluído
```

Crie ou edite um produto e confirme no log do `nodeworker-sync-elastic`:
```
[worker:sync-elastic] processando {"type":"product","action":"index",...}
[worker:sync-elastic] concluído
```

### MCP — tools/list e tools/call

```sh
# Listar as 3 tools registradas
curl -s -X POST http://localhost:3010/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | jq .result.tools[].name

# Chamar a tool buscar_produto
curl -s -X POST http://localhost:3010/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_produto","arguments":{"query":"ração"}}}' | jq .

# Chamar a tool listar_salas
curl -s -X POST http://localhost:3010/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"listar_salas","arguments":{}}}' | jq .
```

Tools registradas: `buscar_produto`, `listar_salas`, `ultimas_mensagens_da_sala`.

### Grafana — painel provisionado

Acesse `http://localhost:3030`, usuário `admin`, senha = `GRAFANA_PASSWORD` do `.env`.

O painel **PetShop** exibe:
- Requisições por segundo por rota
- Taxa de erro (4xx e 5xx)
- Taxa de acerto do cache Redis (`cache_hits_total` / `cache_misses_total`)

### Chat — duas abas conversando

1. Abra `http://localhost:8080/rooms.html` e entre na **Sala Seed 1**
2. Em duas abas com usuários diferentes (`user1@seed.com` e `user2@seed.com`), acesse `http://localhost:8080/chat.html`
3. Selecione **Sala Seed 1** nas duas abas e troque mensagens

### Elasticsearch — busca com tolerância a erro

```sh
# Busca com erro de digitação ("racao" em vez de "ração")
curl -s "http://localhost:8080/api/search/products?q=racao" \
  -H "Cookie: auth_token=<jwt>" | jq .
```

### Redis — X-Cache

```sh
# Primeira chamada: MISS
curl -s -I "http://localhost:8080/api/products" -H "Cookie: auth_token=<jwt>" \
  | grep X-Cache
# X-Cache: MISS

# Segunda chamada: HIT
curl -s -I "http://localhost:8080/api/products" -H "Cookie: auth_token=<jwt>" \
  | grep X-Cache
# X-Cache: HIT
```

### Redes — portas fechadas e separação

```sh
# Postgres, Elasticsearch e Redis recusam conexão do host
nc -zv localhost 5432   # recusa
nc -zv localhost 9200   # recusa
nc -zv localhost 6379   # recusa

# Inspecionar as duas redes
docker network inspect projeto-petshop_edge-network
docker network inspect projeto-petshop_data-network

# Nginx NÃO está na data-network — não alcança o Postgres
docker compose exec nginx nc -zv postgres_host 5432   # falha

# nodeweb está nas duas redes — alcança o Postgres
docker compose exec nodeweb nc -zv postgres_host 5432  # conecta
```

### Volume de estáticos — Vite compila dentro do Docker

```sh
# Derruba tudo e apaga os volumes (inclusive o public-volume)
docker compose down -v

# Sobe de novo — o Vite recompila e o Nginx serve automaticamente
docker compose up -d --build

# O site deve aparecer em http://localhost:8080 sem nenhum build manual
```

---

## Estrutura do repositório

```
projeto-petshop/
├── docker-compose.yml
├── .env.example
├── _web.js            ← entrypoint HTTP (Controllers)
├── _websocket.js      ← entrypoint WebSocket (Events)
├── _worker.js         ← entrypoint Worker (Jobs)
├── _command.js        ← entrypoint CLI (Commands)
├── _mcp.js            ← entrypoint MCP (Tools)
├── app/
│   ├── Http/Controllers/     ← Controllers por entidade
│   ├── Http/Middlewares/     ← Auth, Metrics, VerifyImage
│   ├── Events/Chat/          ← JoinEvent, MessageEvent, TypingEvent
│   ├── Jobs/                 ← SaveMessageJob, SyncElasticJob
│   ├── Commands/             ← MigrateCommand, SeedCommand, ReindexCommand
│   ├── Tools/                ← BuscarProdutoTool, ListarSalasTool, UltimasMensagensDaSalaTool
│   ├── Services/             ← regra de negócio compartilhada
│   └── Models/               ← Sequelize models
├── utils/             ← createEvent/Job/Tool/Command + loaders
├── database/          ← conexões Sequelize e relations
├── routes/            ← roteadores Express
├── docker/            ← Dockerfiles, Nginx, Prometheus, Grafana
├── resources/         ← fontes do frontend (Vite + React + TypeScript)
│   ├── js/api/        ← _clientApi.ts (axios com withCredentials)
│   ├── js/components/ ← Header, Page, AsyncState, Pagination
│   ├── js/hooks/      ← useAxios, usePaginated, useDebounce
│   ├── js/pages/      ← 9 views (LoginPage … ChatPage)
│   ├── js/types/      ← tipos TypeScript das entidades
│   └── js/styles/     ← global.css
└── docs/
    ├── modelo.md      ← erDiagram Mermaid
    └── arquitetura.md ← diagrama de containers, redes e caminho do chat
```

---

## Views implementadas

| # | View | Arquivo | Conceito demonstrado |
|---|------|---------|----------------------|
| V1 | Login e cadastro | `LoginPage.tsx` | cookie auth_token, try/catch, URLSearchParams |
| V2 | Lista de usuários | `UsersPage.tsx` | paginação, X-Cache HIT/MISS |
| V3 | Meu perfil | `ProfilePage.tsx` | API Contextual, useRef (foco) |
| V4 | Upload de imagem | `UploadPage.tsx` | FormData, blob, URL.createObjectURL, preview |
| V5 | Meus pets | `PetsPage.tsx` | CRUD /me/pets, id_user do token |
| V6 | Produtos | `ProductsPage.tsx` | CRUD completo, cache X-Cache |
| V7 | Salas (N×N) | `RoomsPage.tsx` | checkboxes, Promise.all, join/leave |
| V8 | Busca | `SearchPage.tsx` | debounce 300 ms, Elasticsearch |
| V9 | Chat | `ChatPage.tsx` | Socket.IO, 3 Events, useRef (scroll), limpeza |

---

## Limpeza

```sh
# Parar e remover containers
docker compose down

# Remover containers + volumes (apaga banco, índices e assets compilados)
docker compose down -v
```
