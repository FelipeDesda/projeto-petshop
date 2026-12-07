#!/bin/sh
set -e
if [ "$1" = "node" ] && [ "$2" = "_web.js" ]; then
  node _command.js migrate
fi
exec "$@"
