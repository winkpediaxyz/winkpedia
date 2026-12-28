#!/bin/sh
set -eu

claims_file="${CLAIMS_FILE:-/app/data/catalog/claims.json}"
claims_dir="$(dirname "$claims_file")"

if [ "$(id -u)" = "0" ]; then
  mkdir -p "$claims_dir"
  chown -R node:node "$claims_dir"
  if [ "$#" -gt 0 ]; then
    exec setpriv --reuid=node --regid=node --init-groups "$@"
  fi
  exec setpriv --reuid=node --regid=node --init-groups node server/index.js
fi

mkdir -p "$claims_dir"
if [ "$#" -gt 0 ]; then
  exec "$@"
fi
exec node server/index.js
