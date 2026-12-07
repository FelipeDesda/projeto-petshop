#!/bin/sh
set -e

# Aguarda host:porta aceitar conexao TCP
wait_for() {
  node -e '
    const net = require("net");
    const [host, port, name] = process.argv.slice(1);
    const tryConnect = () => {
      const s = net.connect(Number(port), host);
      s.on("connect", () => { s.end(); console.log(name + " pronto"); process.exit(0); });
      s.on("error", () => { s.destroy(); setTimeout(tryConnect, 2000); });
    };
    tryConnect();
  ' "$1" "$2" "$3"
}

url_host() { node -e 'console.log(new URL(process.argv[1]).hostname)' "$1"; }
url_port() { node -e 'const u = new URL(process.argv[1]); console.log(u.port || process.argv[2])' "$1" "$2"; }

if [ "$1" = "node" ] && [ "$2" = "_web.js" ]; then
  wait_for "${POSTGRES_HOST:-postgres_host}" "${POSTGRES_PORT:-5432}" postgres
  RABBIT="${RABBITMQ_URL:-amqp://rabbitmq_host:5672}"
  wait_for "$(url_host "$RABBIT")" "$(url_port "$RABBIT" 5672)" rabbitmq
  ELASTIC="${ELASTICSEARCH_URL:-http://elasticsearch_host:9200}"
  wait_for "$(url_host "$ELASTIC")" "$(url_port "$ELASTIC" 9200)" elasticsearch
  node _command.js migrate
fi
exec "$@"
