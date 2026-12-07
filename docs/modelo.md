# Modelo de dados

Fonte: `app/Models/*.js` e `database/relations.js`. O banco é PostgreSQL e o schema é criado por `sequelize.sync({ alter: true })` no comando `migrate`.

```mermaid
erDiagram
    USER ||--o{ ADDRESS : "possui"
    USER ||--o{ PET : "possui"
    USER ||--o{ ORDER : "realiza"
    ORDER ||--|{ ORDER_ITEM : "contem"
    PRODUCT ||--o{ ORDER_ITEM : "aparece em"
    USER ||--o{ USER_ROOM : "participa"
    ROOM ||--o{ USER_ROOM : "tem membros"
    ROOM ||--o{ CHAT_MESSAGE : "recebe"
    USER ||--o{ CHAT_MESSAGE : "escreve"

    USER {
        int id PK
        text name
        text email UK
        text password "hash bcrypt"
        text phone
        text picture "caminho da imagem de perfil"
        enum role "user | admin | moderator"
    }
    ADDRESS {
        int id PK
        int id_user FK
        text name
        text district
        text city
    }
    PET {
        int id PK
        int id_user FK
        text name
        text species
        text breed
        date birth_date
    }
    PRODUCT {
        int id PK
        text name
        text description
        text category
        decimal price "10,2"
        int stock
    }
    ORDER {
        int id PK
        int id_user FK
        text status
        decimal total "10,2"
    }
    ORDER_ITEM {
        int id PK
        int id_order FK
        int id_product FK
        int quantity
        decimal unit_price "10,2"
    }
    ROOM {
        int id PK
        string name
        text description
    }
    USER_ROOM {
        int id PK
        int id_user FK
        int id_room FK
        datetime joined_at
    }
    CHAT_MESSAGE {
        int id PK
        int id_room FK
        int id_user FK
        text text
    }
```

## Notas

- Tabelas físicas: `users`, `addresses`, `pets`, `products`, `orders`, `order_items`, `rooms`, `user_rooms`, `chat_messages`.
- `ORDER_ITEM` é o pivô N:N entre `ORDER` e `PRODUCT` e guarda `quantity` e `unit_price`. Há índice único em `(id_order, id_product)`.
- `USER_ROOM` é o pivô N:N entre `USER` e `ROOM` (`belongsToMany` com `through: UserRoomModel`).
- `CHAT_MESSAGE` é a entidade nova do chat: pertence a uma sala e a um autor. É gravada pelo worker `save-message`.
- Campo de imagem: `users.picture` (TEXT) guarda o nome do arquivo de perfil. Os arquivos ficam em `storage/users`, volume `uploads-volume`. Rotas: `POST/GET /me/image` (MeApi) e `POST /users/image/:id` (UserApi).
- Não há campo de imagem em `products` nem `pets`.
- As tabelas usam `created_at`/`updated_at` (`timestamps: true`), omitidos do diagrama.
