# Revisão Fase 2 (Docker e infraestrutura), passe 2

Commits: d7d6eae (fase), f52f7cc (correção do B1). Evidência registrada: `docker compose config -q` OK; build e subida de 12 containers; curl em /metrics e /api/metrics = 404; grafana /api/health = 200; commit f52f7cc testou /api/Metrics, /api/METRICS, /Metrics e /api/metrics/ = 404. B1 resolvido (`location ~* ^/(api/)?metrics/?$`). Compose, redes, aliases, volumes, portas, default.conf, Dockerfiles, prometheus, Grafana (métricas `http_request_duration_seconds`, `cache_hits_total`, `cache_misses_total` existem no MetricsMiddleware) e entrypoint atendem aos requisitos.

## Bloqueadores

### B2. Build do nodevitecompiler depende de `public/`, que passa a ser ignorado e removido do git
- `docker/node-vite/Dockerfile:6`: `COPY public ./public-src`; `vite.config.js` usa `publicDir: "../public-src"`.
- `.gitignore` inclui `/public/` (requisito) e o índice já está com `public/404.html` e `public/teste.css` removidos (`git status`: `D`). Em um clone limpo após esse commit, `public/` não existe e `COPY public` falha, então `docker compose up --build` quebra e o public-volume nunca é preenchido (nginx sem estáticos). A verificação registrada só passou porque `public/` existia localmente.
- Correção: mover os estáticos-fonte (404.html, teste.css) para `resources/` (ou `resources/public`) versionado e remover o `COPY public`/`publicDir`; ou tornar o COPY independente de `public/`.

### B3. Segredos com valor padrão versionados no docker-compose.yml
- `docker-compose.yml:14-16,20-21` e grafana: `JWT_SECRET:-troque-este-segredo`, `ADMIN_PASSWORD:-admin123`, `GRAFANA_PASSWORD:-admin`, `POSTGRES_PASSWORD:-unifaat_password`, `RABBITMQ_PASSWORD:-petshop_password`.
- Sem `.env`, a pilha sobe com JWT conhecido (qualquer pessoa forja cookie `auth_token` de admin na porta 8080), admin com senha conhecida e Grafana/RabbitMQ (portas publicadas) com credenciais padrão. Viola "sem segredos versionados".
- Correção: usar `${JWT_SECRET:?defina no .env}`, `${ADMIN_PASSWORD:?...}`, `${GRAFANA_PASSWORD:?...}`, `${POSTGRES_PASSWORD:?...}`, `${RABBITMQ_PASSWORD:?...}` (sem fallback), mantendo placeholders só no .env.example.

## Observações (não bloqueiam)
- nodeweb entra em crash-loop por import inexistente em LoginController.js (pré-existente, registrado no commit); há alteração não commitada nesse arquivo.
- Volume extra `uploads-volume` além dos sete listados; funcional.
