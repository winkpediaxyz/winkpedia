FROM node:22-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb

RUN apt-get update \
  && apt-get install -y --no-install-recommends git ca-certificates util-linux \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8787 \
    INK_RPC=https://rpc-gel.inkonchain.com \
    INK_CHAIN_ID=57073 \
    CLAIMS_FILE=/app/data/catalog/claims.json
WORKDIR /app
COPY server ./server
COPY data ./data
COPY docker/api-entrypoint.sh /app/api-entrypoint.sh
RUN cd /app/server && npm ci --omit=dev \
  && chmod 755 /app/api-entrypoint.sh \
  && chown -R node:node /app/server /app/data
EXPOSE 8787
ENTRYPOINT ["/app/api-entrypoint.sh"]
CMD ["node", "server/index.js"]
