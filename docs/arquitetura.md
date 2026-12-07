# Arquitetura

Fonte: `docker-compose.yml` e `docker/nginx/default.conf`. Todos os processos Node usam a mesma imagem (`petshop-node`) e mudam apenas o comando.

## Entrypoints e unidades

```mermaid
flowchart LR
    subgraph web["_web.js (HTTP/REST)"]
        W1[routes + Controllers]
        W2[Middlewares: Auth, Metrics]
        W3[Services: Room, Message, Product, Cache]
    end
    subgraph ws["_websocket.js (Socket.IO)"]
        S1["Events: chat:join, chat:message, chat:typing"]
        S2["QueueService: exchange fanout notifications"]
    end
    subgraph wk["_worker.js --queue=..."]
        K1["Job: save-message (SaveMessageJob)"]
        K2["Job: sync-elastic (SyncElasticJob)"]
    end
    subgraph mcp["_mcp.js (MCP, porta 3010)"]
        M1[Tool: buscar_produto]
        M2[Tool: listar_salas]
        M3[Tool: ultimas_mensagens_da_sala]
    end
    subgraph cmd["_command.js (CLI)"]
        C1[Command: migrate]
        C2[Command: seed]
        C3[Command: reindex]
    end
```

| Entrypoint | Unidades | Serviço no compose |
| --- | --- | --- |
| `_web.js` | Controllers, Middlewares, Services | `nodeweb` |
| `_websocket.js --exchange=notifications` | Events em `app/Events/Chat` | `nodewebsocket` |
| `_worker.js --queue=<nome>` | Jobs em `app/Jobs` | `nodeworker-save-message`, `nodeworker-sync-elastic` |
| `_mcp.js` | Tools em `app/Tools` | `nodemcp` |
| `_command.js <cmd>` | Commands em `app/Commands` | `nodecommand` (profile `cli`, efêmero) |

## Containers por rede

```mermaid
flowchart TB
    host((Host))
    subgraph edge["edge-network"]
        nginx
        nodeweb_e["nodeweb"]
        nodewebsocket_e["nodewebsocket"]
        nodemcp_e["nodemcp"]
        grafana_e["grafana"]
    end
    subgraph data["data-network"]
        nodeweb_d["nodeweb"]
        nodewebsocket_d["nodewebsocket"]
        nodemcp_d["nodemcp"]
        w1[nodeworker-save-message]
        w2[nodeworker-sync-elastic]
        nodecommand
        postgres
        rabbitmq
        elasticsearch
        redis
        prometheus
        grafana_d["grafana"]
    end
    none["sem rede (network_mode: none): nodevitecompiler"]
    host -- "8080" --> nginx
    host -- "15672" --> rabbitmq
    host -- "3010" --> nodemcp_e
    host -- "3030 (GRAFANA_PORT)" --> grafana_e
```

`nodeweb`, `nodewebsocket`, `nodemcp` e `grafana` estão nas duas redes. `nginx` só na `edge-network`. O `nodevitecompiler` não tem rede e escreve no `public-volume`, que o `nginx` monta somente leitura.

## Portas publicadas

| Host | Container | Serviço |
| --- | --- | --- |
| 8080 | 80 | nginx |
| 15672 | 15672 | rabbitmq (painel de gerenciamento) |
| `${MCP_PORT:-3010}` | `${MCP_PORT:-3010}` | nodemcp |
| `${GRAFANA_PORT:-3030}` | 3000 | grafana |

Sem porta publicada: postgres, redis, elasticsearch, prometheus, nodeweb (3000), nodewebsocket (3001) e a 5672 (AMQP) do RabbitMQ.

Rotas do Nginx: `/api/` vai para `nodeweb_host:3000` (prefixo removido), `/socket.io/` vai para `nodewebsocket_host:3001` (com Upgrade), `/metrics` e `/api/metrics` retornam 404 e o resto é estático do `public-volume`.

## Caminho da mensagem do chat

```mermaid
sequenceDiagram
    participant B as Navegador
    participant N as nginx
    participant WS as nodewebsocket
    participant MQ as RabbitMQ
    participant W as nodeworker-save-message
    participant PG as PostgreSQL
    B->>N: Socket.IO /socket.io/ (cookie auth_token)
    N->>WS: proxy com Upgrade
    B->>WS: chat:message {roomId, text}
    WS->>MQ: publish no exchange fanout "notifications" (type=message)
    WS->>MQ: dispatch na fila "save-message"
    MQ-->>WS: entrega a cada servidor websocket (fila dinâmica)
    WS-->>B: chat:message para a sala room:<id>
    MQ->>W: job save-message
    W->>PG: INSERT em chat_messages
```

A entrega aos clientes (fanout) e a gravação (fila `save-message`) são independentes: a mensagem aparece na sala mesmo antes de ser persistida. O histórico é lido depois via API (`/rooms/:id/messages`) e pela tool MCP `ultimas_mensagens_da_sala`.
