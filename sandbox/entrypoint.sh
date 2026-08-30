#!/bin/sh

edge-runtime start \
  --ip "::" \
  --port "${PORT}" \
  --main-service "./eszips/main.eszip" "--main-entrypoint" "file:///sandbox/main/index.ts" \
  --enable-otel "main" \
  --graceful-exit-timeout 90 \
  --main-worker-request-idle-timeout 160000 \
  --user-worker-request-idle-timeout 150000 \
  --request-buffer-size 65536 \
  --max-parallelism 1 \
  --log-source
