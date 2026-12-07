# PetShop API - Desenvolvimento Web
## Integrantes
<!-- A preencher pelo grupo -->
| Nome | RA/Matrícula |
| ---- | ------------ |
| _a preencher_ | _a preencher_ |
| _a preencher_ | _a preencher_ |

Documentação complementar: [`docs/modelo.md`](docs/modelo.md) (modelo de dados) e [`docs/arquitetura.md`](docs/arquitetura.md) (entrypoints, redes, portas e caminho da mensagem do chat).

## Vídeo requisitados
* **INFRA**: https://www.youtube.com/watch?v=1l3uOazQnOQ
* **Banco de Dados**: https://www.youtube.com/watch?v=2KptdSo7Y50

## Credenciais do Banco de Dados

| Parâmetro   | Valor              |
| ----------- | ------------------ |
| **Host**    | `postgres_host` (apenas dentro da data-network) |
| **Porta**   | `5432` (não publicada no host) |
| **Usuário** | `unifaat_user` (padrão de `POSTGRES_USER`) |
| **Senha**   | valor de `POSTGRES_PASSWORD` no `.env` |

---

## Estrutura do Projeto

* **SQL/**: Contém todos os scripts DDL utilizados na criação da estrutura do banco de dados.

## 1. Identificação do Projeto

**Sistema:** PetShop API.

**Descrição:** backend REST para uma loja de petshop, com clientes, endereços, pets, produtos, pedidos e itens de pedido. A aplicação possui autenticação JWT, senha criptografada com bcrypt, ORM Sequelize, PostgreSQL e documentação Swagger.

**Caminho escolhido:** Opção A - Docker/Orquestração Local.

Arquitetura:

```txt
Host -> Nginx -> nodeweb (REST)        -> PostgreSQL / Redis / Elasticsearch / RabbitMQ
              -> nodewebsocket (chat)  -> RabbitMQ (fanout) -> workers -> PostgreSQL / Elasticsearch
Host -> nodemcp (MCP, :3010)
```

O `nodeweb` e o `nodewebsocket` não são publicados no host. O acesso externo acontece pelo Nginx em `http://localhost:8080`. Diagramas em `docs/arquitetura.md`.

## 2. Pré-requisitos

- Docker Desktop com integração WSL2 habilitada.
- Node.js 24 ou superior, caso rode localmente sem Docker.
- PostgreSQL 17 ou superior, caso rode localmente sem Docker.
- Arquivo `.env` somente se desejar sobrescrever as variáveis padrão.

O `docker-compose.yml` exige cinco variáveis sem valor padrão: `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, `RABBITMQ_PASSWORD` e `GRAFANA_PASSWORD`. Sem elas, `docker compose config` falha. Crie o `.env` a partir do exemplo e troque os valores `troque-...`:

```sh
cp .env.example .env
```

O `.env` está no `.gitignore` e não é versionado. O `.env.docker` é versionado, mas contém só `IS_DOCKER=true`. Nunca comite senhas, tokens ou chaves reais.

## 3. Como Subir

Build e execução completa:

```sh
docker compose up --build
```

Em segundo plano:

```sh
docker compose up -d --build
```

URL da API:

```txt
http://localhost:8080
```

Swagger:

```txt
http://localhost:8080/docs
```

## 4. Entrypoints e Commands

Entrypoint do servidor web:

```sh
node _web.js
```

Os cinco entrypoints são `_web.js`, `_websocket.js`, `_worker.js`, `_mcp.js` e `_command.js`.

Comandos (`app/Commands`): `migrate`, `seed` e `reindex`. O serviço `nodecommand` (profile `cli`, efêmero) já tem `node _command.js` como entrypoint, então só o nome do comando é passado. O serviço se chama `nodecommand` no compose (não `nodecommand-container`).

```sh
docker compose run --rm nodecommand migrate   # equivale a: node _command.js migrate
docker compose run --rm nodecommand seed
docker compose run --rm nodecommand reindex   # reindexa produtos no Elasticsearch
```

Sem Docker: `node _command.js <migrate|seed|reindex>`.

Ao subir o `nodeweb`, o entrypoint aguarda Postgres, RabbitMQ e Elasticsearch e executa `node _command.js migrate` antes de iniciar o servidor.

Usuários de teste:

- Admin: criado pelo `migrate` com `ADMIN_EMAIL` (padrão `admin@petshop.local`) e `ADMIN_PASSWORD` do `.env`.
- Seed: `user1@seed.com`, `user2@seed.com` e `user3@seed.com`, senha `senha123` (`app/Commands/SeedCommand.js`).

Aviso: o `SeedCommand` busca endereços por `street` e usa `zip`, `state` e `number`, campos que `AddressModel` não tem (`name`, `district`, `city`). Os usuários são criados antes dessa etapa, mas o comando deve falhar ao criar endereços. O seed não foi executado (a executar).

## 5. Entidades e Relacionamentos

Tabelas principais:

- `users`: clientes/usuários. Possui `email` único, `password` criptografado com bcrypt e `role` para autorização.
  - Campos: id, name, email, password, phone, picture, **role** (user|admin|moderator)
- `addresses`: endereços dos clientes.
- `pets`: pets vinculados aos clientes.
- `products`: catálogo e estoque da loja.
- `orders`: pedidos realizados pelos clientes.
- `order_items`: tabela pivô dos produtos dentro de cada pedido.

Relacionamentos:

- `users 1:N addresses`
- `users 1:N pets`
- `users 1:N orders`
- `orders N:N products` por meio da tabela pivô `order_items`

A tabela pivô `order_items` possui Model própria em `app/Models/OrderItemModel.js`.

## 5.1 Entrega de Banco de Dados

O banco escolhido para o sistema é **PostgreSQL**, um banco SQL relacional. A escolha está documentada em `justificativa/arquitetura.md`.

Artefatos de banco:

- `modelagem/der.png`: diagrama conceitual.
- `modelagem/modelo_logico.png`: diagrama lógico.
- `modelagem/dicionario_dados.md`: dicionário de dados, constraints e índices.
- `scripts/setup.sql`: DDL completo com PKs, FKs, constraints e índices.
- `scripts/seed/seed.sql`: carga inicial com mais de 100 registros coerentes.
- `queries/crud.sql`: exemplos CRUD.
- `queries/consultas_avancadas.sql`: 5 consultas críticas com `EXPLAIN ANALYZE`.
- `queries/consultas_criticas.md`: explicação das consultas críticas e evidências de otimização.
- `queries/agregacoes.sql`: consultas de relatório/agregação.

## 6. Rotas REST

Rota pública:

- `POST /login`: gera token JWT.

Rotas protegidas por JWT e autorização:

**Usuários:**
- `GET /users`: lista usuários (apenas admin)
- `GET /users/:id`: obter usuário (apenas proprietário ou admin)
- `POST /users`: criar usuário (público)
- `PUT /users/:id`: atualizar usuário (apenas proprietário ou admin)
- `DELETE /users/:id`: deletar usuário (apenas proprietário ou admin)

**Endereços (do usuário autenticado):**
- `GET /addresses`: lista endereços do usuário
- `GET /addresses/:id`: obter endereço (apenas proprietário ou admin)
- `POST /addresses`: criar endereço (requer autenticação)
- `PUT /addresses/:id`: atualizar endereço (apenas proprietário ou admin)
- `DELETE /addresses/:id`: deletar endereço (apenas proprietário ou admin)

**Pets (do usuário autenticado):**
- `GET /pets`: lista pets do usuário
- `GET /pets/:id`: obter pet (apenas proprietário ou admin)
- `POST /pets`: criar pet (requer autenticação)
- `PUT /pets/:id`: atualizar pet (apenas proprietário ou admin)
- `DELETE /pets/:id`: deletar pet (apenas proprietário ou admin)

**Produtos (catálogo público):**
- `GET /products`: lista produtos (público)
- `GET /products/:id`: obter produto (público)
- `POST /products`: criar produto (apenas admin)
- `PUT /products/:id`: atualizar produto (apenas admin)
- `DELETE /products/:id`: deletar produto (apenas admin)

**Pedidos (do usuário autenticado):**
- `GET /orders`: lista pedidos do usuário
- `GET /orders/:id`: obter pedido (apenas proprietário ou admin)
- `POST /orders`: criar pedido (requer autenticação)
- `PUT /orders/:id`: atualizar pedido (apenas proprietário ou admin)
- `DELETE /orders/:id`: deletar pedido (apenas proprietário ou admin)

## 6.1 Autenticação e Autorização

### Camadas de Segurança

O sistema implementa segurança em 3 camadas:

1. **AuthMiddleware** (`app/Http/Middlewares/AuthMiddleware.js`): Valida JWT e extrai `id` e `role`
2. **Middlewares de Permissões**:
   - `CheckAdminMiddleware`: Verifica se o usuário é admin
   - `CheckOwnerOrAdminMiddleware`: Verifica se é proprietário do recurso ou admin
   - `CheckResourceOwnerMiddleware`: Factory dinâmica para verificar propriedade de qualquer recurso

3. **Lógica nos Controllers**: Filtros adicionais de negócio

### Papéis (Roles)

- **user**: Usuário comum, acessa apenas seus próprios dados
- **admin**: Acesso total, gerencia usuários, produtos, etc.
- **moderator**: Reservado para futuro (não implementado ainda)

### Fluxo de Autorização

Exemplo: Atualizar um endereço

```
1. Cliente faz: PUT /addresses/5 com Authorization: Bearer <token>
2. AuthMiddleware valida o token e extrai request.user = { id: 3, role: 'user' }
3. CheckResourceOwnerMiddleware(AddressModel, 'id_user') verifica:
   - Se role === 'admin': permite
   - Se id_user do endereço === id do usuário: permite
   - Caso contrário: nega com 403
4. UpdateAddressController executa a atualização
```

## 7. Login e JWT

Depois das migrations, o admin inicial existe com `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`. Faça login pelo Nginx (prefixo `/api/`):

```sh
curl -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@petshop.local","password":"SUA_ADMIN_PASSWORD"}'
```

Observação: nos exemplos abaixo, use `http://localhost:8080/api/...` no lugar de `http://localhost:8080/...`. A autenticação do navegador e do WebSocket usa o cookie `auth_token`.

Resposta (JWT contém `id` e `role`):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Use o token retornado:

```http
Authorization: Bearer SEU_TOKEN
```

Exemplo de criação de produto (apenas admin):

```sh
curl -X POST http://localhost:8080/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"name":"Ração premium","description":"Ração para cães adultos","category":"Alimentação","price":129.90,"stock":25}'
```

Exemplo de acesso negado (user tentando listar todos os usuários):

```sh
# User com role 'user' tenta acessar:
curl -X GET http://localhost:8080/users \
  -H "Authorization: Bearer USER_TOKEN"

# Resposta 403:
{
  "error": "Access denied: Admin role required"
}
```

Exemplo de criação de pedido (requer autenticação):

```json
{
  "id_user": 1,
  "items": [
    {
      "id_product": 1,
      "quantity": 2
    }
  ]
}
```

## 8. Infraestrutura Docker
Servicos (`docker-compose.yml`):
- `nginx`: unico ponto de entrada HTTP, porta `8080`. `/api/` remove o prefixo e repassa ao `nodeweb`; `/socket.io/` (com Upgrade) vai ao `nodewebsocket`; o resto serve estaticos do `public-volume` (somente leitura). `/metrics` retorna 404 pelo Nginx.
- `nodevitecompiler`: compilador Vite em modo watch, escreve no `public-volume`; sem rede.
- `nodeweb`, `nodewebsocket` (`--exchange=notifications`), `nodeworker-save-message` e `nodeworker-sync-elastic` (`--queue=...`), `nodemcp` (porta `3010` publicada).
- `nodecommand`: efemero, profile `cli` (`docker compose run --rm nodecommand migrate`).
- `postgres`, `redis`, `elasticsearch` (single-node): sem `ports:`, acessiveis apenas pela `data-network`.
- `rabbitmq` (management): so a `15672` (painel) e publicada, para inspecionar filas pelo navegador; a `5672` (AMQP) fica na `data-network`. Como a publicacao de portas nao funciona em redes `internal`, a `data-network` e uma bridge comum.
- `prometheus` (scrape de `nodeweb_host:3000/metrics` pela `data-network`) e `grafana` (porta `3030`, datasource e dashboard provisionados em `docker/grafana/provisioning/`).
Redes:
- `edge-network`: nginx, nodeweb, nodewebsocket, nodemcp, grafana.
- `data-network`: nodeweb, nodewebsocket, nodemcp, workers, nodecommand, postgres, rabbitmq, elasticsearch, redis, prometheus, grafana. O Nginx nao participa.
Volumes: `public`, `postgres`, `redis`, `rabbitmq`, `elasticsearch`, `prometheus`, `grafana` e `uploads` (storage/users).
Imagens:
- O Dockerfile do Node usa multi-stage build e copia os 5 entrypoints, `app`, `bootstrap`, `database`, `routes`, `storage` e `utils` (sem `resources/` e `public/`). O `node-vite` tem Dockerfile proprio.
- O entrypoint do `nodeweb` aguarda Postgres, RabbitMQ e Elasticsearch antes de migrar.
- `.dockerignore` evita envio de `node_modules`, `.env`, logs e pastas de IDE ao daemon.
## 9. Bibliotecas

- `express`: servidor HTTP e rotas REST.
- `sequelize`: ORM.
- `pg`: driver PostgreSQL.
- `bcrypt`: criptografia de senhas.
- `jsonwebtoken`: autenticação JWT.
- `dotenv`: variáveis de ambiente.
- `express-fileupload`: upload de imagem.
- `swagger-ui-express`: documentação Swagger.
- `chalk`: mensagens de terminal.

## 10. Verificação e Evidências

Validar containers:

```sh
docker compose ps
```

Logs (nomes dos serviços do compose):

```sh
docker compose logs nodeweb nginx
docker compose logs nodeworker-save-message nodeworker-sync-elastic
docker compose logs nodemcp nodewebsocket
```

Persistência e comandos:

```sh
docker compose restart postgres
docker compose run --rm nodecommand migrate
```

O acesso à API ocorre pelo Nginx. O PostgreSQL não tem porta publicada no compose atual (só a `data-network`).

Automação CI/CD:

- Workflow: `.github/workflows/docker-build.yml`
- O pipeline faz build das imagens Node e Nginx.
- Se as variáveis/segredos `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `ECR_REGISTRY`, `ECR_NODE_REPOSITORY` e `ECR_NGINX_REPOSITORY` forem configurados no GitHub, o workflow também publica as imagens no Amazon ECR.

## 11. Troubleshooting e Limpeza

Se o Docker não estiver disponível dentro do WSL, habilite a integração em Docker Desktop > Settings > Resources > WSL Integration.

Parar containers:

```sh
docker compose down
```

Remover containers e volumes:

```sh
docker compose down -v
```

## 12. Provas e evidências

Status: **a executar** (a stack completa não foi subida nesta etapa). Cada bloco mostra o comando; cole a saída real no lugar indicado. Não há saídas inventadas.

### 12.1 Redes

```sh
docker network ls
docker network inspect projeto-petshop_edge-network projeto-petshop_data-network --format '{{.Name}}: {{range .Containers}}{{.Name}} {{end}}'
```

Resultado esperado pelo `docker-compose.yml`: `edge-network` com nginx, nodeweb, nodewebsocket, nodemcp e grafana; `data-network` com os demais, exceto nginx e nodevitecompiler (sem rede). Saída obtida: _a executar_.

### 12.2 Teste de conectividade com nc

```sh
# nginx está só na edge-network: não alcança o postgres
docker compose exec nginx nc -zv postgres_host 5432     # esperado: falha (host desconhecido)
# nodeweb está nas duas redes
docker compose exec nodeweb nc -zv postgres_host 5432   # esperado: open
docker compose exec nodeweb nc -zv rabbitmq_host 5672   # esperado: open
```

O `nc` existe nas imagens alpine (busybox). Saída obtida: _a executar_.

### 12.3 Logs dos workers

```sh
docker compose logs nodeworker-save-message
docker compose logs nodeworker-sync-elastic
```

Saída obtida: _a executar_.

### 12.4 MCP: tools/list e tools/call

O `nodemcp` usa Streamable HTTP em `POST http://localhost:3010/mcp` (stateless). Tools: `buscar_produto`, `listar_salas`, `ultimas_mensagens_da_sala`.

```sh
curl -s -X POST http://localhost:3010/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -s -X POST http://localhost:3010/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"listar_salas","arguments":{}}}'
```

Na fase 1, `node _mcp.js` foi iniciado localmente e o `tools/list` via HTTP retornou as 3 tools (registrado no commit `c10c570`). O `tools/call` e a execução dentro do Docker: _a executar_.

### 12.5 Por que só a porta 15672 do RabbitMQ é publicada

- A `15672` é o painel de gerenciamento, usado no navegador para inspecionar filas e exchanges (`http://localhost:15672`, usuário `RABBITMQ_USER`).
- A `5672` (AMQP) só é usada por nodeweb, nodewebsocket, workers e nodemcp, que estão na `data-network` e acessam `rabbitmq_host:5672`. Publicá-la no host exporia o broker sem necessidade.
- A `data-network` é uma bridge comum (não `internal`), porque a publicação de portas não funciona em redes `internal`.
