# Implementation Plan — Chat Domain (Salas + Mensagens)

> Escopo: implementar o domínio de chat (rooms + messages) sobre a base Express ESM + Sequelize existente, na branch `main`.
> Áreas 1, 4 (parcial), 5, 6 (parcial) e infraestrutura mínima necessária.

---

- [ ] 1. Criar `app/Models/RoomModel.js`
      Model Sequelize para a tabela `rooms`: colunas `id` (INTEGER PK autoIncrement), `name` (TEXT NOT NULL), `description` (TEXT nullable), `created_at`, `updated_at`. Seguir o padrão de `ProductModel.js` (tableName explícito, timestamps com alias snake_case).
      Files: `app/Models/RoomModel.js`
      Verify: `node --input-type=module <<< "import './app/Models/RoomModel.js'"` a partir da raiz do projeto não lança erro de parse/import (requer variáveis de ambiente — usar `.env` local ou `POSTGRES_HOST=localhost POSTGRES_PORT=6789 ...`). Em Docker: `docker compose run --rm nodecli-container node -e "import('./app/Models/RoomModel.js').then(()=>process.exit(0))"`.

- [ ] 2. Criar `app/Models/UserRoomModel.js`
      Model Sequelize para a tabela `user_rooms` (pivô N×N User↔Room): colunas `id` (INTEGER PK autoIncrement), `id_user` (INTEGER NOT NULL, FK → users), `id_room` (INTEGER NOT NULL, FK → rooms), `joined_at` (DATE NOT NULL, defaultValue `DataTypes.NOW`). Sem `updated_at` (somente `createdAt: 'joined_at'`, `updatedAt: false`).
      Files: `app/Models/UserRoomModel.js`
      Verify: mesmo padrão do item 1 para o novo arquivo.

- [ ] 3. Criar `app/Models/ChatMessageModel.js`
      Model Sequelize para a tabela `chat_messages`: colunas `id` (INTEGER PK autoIncrement), `id_room` (INTEGER NOT NULL, FK → rooms), `id_user` (INTEGER NOT NULL, FK → users), `text` (TEXT NOT NULL), `created_at`, `updated_at`.
      Files: `app/Models/ChatMessageModel.js`
      Verify: mesmo padrão do item 1.

- [ ] 4. Atualizar `database/relations.js` com as associações de chat
      Importar `RoomModel`, `UserRoomModel`, `ChatMessageModel`. Adicionar:
      - `UserModel.belongsToMany(RoomModel, { through: UserRoomModel, foreignKey: 'id_user', otherKey: 'id_room', as: 'rooms' })`
      - `RoomModel.belongsToMany(UserModel, { through: UserRoomModel, foreignKey: 'id_room', otherKey: 'id_user', as: 'members' })`
      - `RoomModel.hasMany(ChatMessageModel, { foreignKey: 'id_room', as: 'messages', onDelete: 'CASCADE' })`
      - `ChatMessageModel.belongsTo(RoomModel, { foreignKey: 'id_room', as: 'room' })`
      - `ChatMessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'author' })`
      - `UserModel.hasMany(ChatMessageModel, { foreignKey: 'id_user', as: 'chatMessages' })`
      Files: `database/relations.js`
      Verify: `node command.js migrate` (dentro do container ou localmente com `.env`) termina sem erro e cria as três tabelas novas no Postgres. Confirmar com `docker compose exec postgres-container psql -U unifaat_user -d unifaat_dw -c "\dt"`.

- [ ] 5. Criar controllers de Room (CRUD)
      Seguir o padrão de `app/Http/Controllers/ProductApi/` (uma função default por arquivo, try/catch, respostas JSON).
      - `ListRoomController.js` — GET `/rooms` paginado (page, limit), inclui `members` count.
      - `GetRoomController.js` — GET `/rooms/:id`, inclui `members` e últimas 20 mensagens (order `created_at DESC`).
      - `CreateRoomController.js` — POST `/rooms`, body `{ name, description }`, requer `CheckAdminMiddleware`.
      - `UpdateRoomController.js` — PUT `/rooms/:id`, body `{ name?, description? }`, requer `CheckAdminMiddleware`.
      - `DeleteRoomController.js` — DELETE `/rooms/:id`, requer `CheckAdminMiddleware`.
      Files: `app/Http/Controllers/RoomApi/ListRoomController.js`, `GetRoomController.js`, `CreateRoomController.js`, `UpdateRoomController.js`, `DeleteRoomController.js`
      Verify: `node _web.js` sobe sem erro de import.

- [ ] 6. Criar controllers de Membership (entrar/sair de sala)
      - `JoinRoomController.js` — POST `/rooms/:id/join`: cria registro em `user_rooms` com `id_user = request.user.id` e `id_room = params.id`. Retorna 409 se já membro.
      - `LeaveRoomController.js` — DELETE `/rooms/:id/leave`: remove registro de `user_rooms`. Retorna 404 se não for membro.
      Files: `app/Http/Controllers/RoomApi/JoinRoomController.js`, `LeaveRoomController.js`
      Verify: `node _web.js` sobe sem erro de import.

- [ ] 7. Criar controllers de ChatMessage
      - `ListMessageController.js` — GET `/rooms/:id/messages` paginado (page, limit), inclui `author` (apenas `id`, `name`), ordena por `created_at ASC`.
      - `CreateMessageController.js` — POST `/rooms/:id/messages`, body `{ text }`, valida que `request.user` é membro da sala (consulta `UserRoomModel`), cria a mensagem.
      - `DeleteMessageController.js` — DELETE `/rooms/:id/messages/:messageId`, apenas o autor da mensagem ou admin pode deletar (verificar `ChatMessageModel.id_user === request.user.id || role === 'admin'`).
      Files: `app/Http/Controllers/RoomApi/ListMessageController.js`, `CreateMessageController.js`, `DeleteMessageController.js`
      Verify: `node _web.js` sobe sem erro de import.

- [ ] 8. Criar `routes/apis/roomRouter.js`
      Registrar todas as rotas de chat em um único Router. `AuthMiddleware` aplicado a todas as rotas (passado pelo router pai). Estrutura:
      ```
      GET    /               → ListRoomController
      GET    /:id            → GetRoomController
      POST   /               → CheckAdminMiddleware, CreateRoomController
      PUT    /:id            → CheckAdminMiddleware, UpdateRoomController
      DELETE /:id            → CheckAdminMiddleware, DeleteRoomController
      POST   /:id/join       → JoinRoomController
      DELETE /:id/leave      → LeaveRoomController
      GET    /:id/messages   → ListMessageController
      POST   /:id/messages   → CreateMessageController
      DELETE /:id/messages/:messageId → DeleteMessageController
      ```
      Files: `routes/apis/roomRouter.js`
      Verify: `node _web.js` sobe sem erro de import.

- [ ] 9. Registrar roomRouter em `routes/router.js`
      Adicionar `import roomRouter from './apis/roomRouter.js'` e `router.use("/rooms", AuthMiddleware, roomRouter)` após o bloco de `orders`. Manter a ordem: a nova linha vai antes do `Return404Controller`.
      Files: `routes/router.js`
      Verify: `node _web.js` sobe; `curl -s http://localhost:3000/rooms` retorna `401` (sem token), confirmando que a rota existe e o middleware funciona.

- [ ] 10. Criar `routes/apis/meRouter.js` e registrar em `router.js`
       Rota contextual do usuário autenticado:
       - `GET /me` → retorna `request.user` hidratado (busca `UserModel.findByPk(request.user.id, { include: ['addresses','pets','orders','rooms'] })`).
       - `GET /me/rooms` → lista as salas que o usuário participa via `UserRoomModel`.
       - `GET /me/messages` → lista as mensagens enviadas pelo usuário paginado.
       Implementar como controllers inline no próprio arquivo de rota (funções locais) ou em `app/Http/Controllers/MeApi/`. Usar o padrão de arquivo de rota IIFE do `userRouter.js`.
       Files: `routes/apis/meRouter.js` (e opcionalmente `app/Http/Controllers/MeApi/MeController.js`, `MeRoomsController.js`, `MeMessagesController.js`)
       Registrar em `routes/router.js`: `router.use("/me", AuthMiddleware, meRouter)`.
       Verify: `node _web.js` sobe; `curl -s http://localhost:3000/me` retorna `401` sem token.

- [ ] 11. Adicionar `docs/Room.json` e `docs/Message.json`
       Seguir o padrão dos arquivos existentes em `docs/` (ex. `docs/Product.json`). Documentar todas as rotas de `/rooms` e `/rooms/:id/messages` com request body, responses 200/201/400/401/403/404 e schemas inline. O `SwaggerDoc.js` carrega automaticamente qualquer `.json` na pasta `docs/`.
       Files: `docs/Room.json`, `docs/Message.json`
       Verify: `node _web.js` sobe e `curl http://localhost:3000/docs/` não retorna erro.

- [ ] 12. Atualizar `.env.example`
       Não há novas variáveis de ambiente para o domínio de chat. Verificar que o arquivo atual cobre todos os campos usados pelo código novo. Se `command.js` ou algum controller introduzir uma variável nova (ex. `COOKIE_SECRET`), adicioná-la com valor de exemplo.
       Files: `.env.example`
       Verify: diff manual confirma que todas as `process.env.X` usadas no novo código estão no `.env.example`.

---

## Digest

### Arquivos novos a criar

| Arquivo | Bloco principal | Teste que cobre |
|---|---|---|
| `app/Models/RoomModel.js` | `sequelize.define('RoomModel', {...}, { tableName: 'rooms', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' })` | `node command.js migrate` — tabela `rooms` criada |
| `app/Models/UserRoomModel.js` | `sequelize.define('UserRoomModel', {...}, { tableName: 'user_rooms', createdAt: 'joined_at', updatedAt: false })` | `node command.js migrate` — tabela `user_rooms` criada |
| `app/Models/ChatMessageModel.js` | `sequelize.define('ChatMessageModel', {...}, { tableName: 'chat_messages', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' })` | `node command.js migrate` — tabela `chat_messages` criada |
| `app/Http/Controllers/RoomApi/*.js` | 7 controllers (5 CRUD + join + leave) | `node _web.js` sem erro; requisições HTTP manuais |
| `app/Http/Controllers/RoomApi/ListMessageController.js` | listagem paginada de mensagens | idem |
| `app/Http/Controllers/RoomApi/CreateMessageController.js` | validação de membership antes de inserir | idem |
| `app/Http/Controllers/RoomApi/DeleteMessageController.js` | autorização autor/admin | idem |
| `routes/apis/roomRouter.js` | Router IIFE com 10 rotas | `node _web.js` sem erro |
| `routes/apis/meRouter.js` | Router IIFE com 3 rotas `/me` | `node _web.js` sem erro |
| `docs/Room.json` | paths `/rooms` e sub-rotas | `GET /docs/` sem erro |
| `docs/Message.json` | paths `/rooms/:id/messages` | `GET /docs/` sem erro |

### Arquivos existentes a modificar

| Arquivo | Bloco alterado | Teste que cobre |
|---|---|---|
| `database/relations.js` | 6 novas associações (linhas após as de `OrderItemModel`) | `node command.js migrate` completo sem erro |
| `routes/router.js` | 2 novas linhas: import de `roomRouter` e `meRouter`, e `router.use(...)` para cada um | `node _web.js` sobe; rotas respondem 401 sem token |
| `.env.example` | apenas se surgir nova `process.env.X` | inspeção manual |

### Build e test commands verificados
- **Iniciar servidor**: `node _web.js` (ou `npm start`)
- **Migrate**: `node command.js migrate`
- **Docker**: `docker compose up --build` → migration automática via `entrypoint.sh`
- **Sem test runner automatizado** no projeto — verificação via `node _web.js` sem erro de import e requisições HTTP manuais (curl / Insomnia).

### Dependências entre itens
1 → 4 (RoomModel necessário antes das associações)
2 → 4 (UserRoomModel necessário antes das associações)
3 → 4 (ChatMessageModel necessário antes das associações)
4 → 5, 6, 7 (associações necessárias para os includes dos controllers)
5, 6, 7 → 8 (controllers necessários antes do router)
8 → 9 (roomRouter necessário antes de registrar no router principal)
9 → 10 (meRouter pode ser desenvolvido em paralelo com 8/9, mas requer 4)
11 pode ser feito em qualquer ordem após 8
12 é independente, feito por último como checagem
