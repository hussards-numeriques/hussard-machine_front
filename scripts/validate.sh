#!/bin/bash

set -e

cd "$(dirname "${BASH_SOURCE[0]}")/.."

run() {
  local label="$1"
  shift
  local output
  if output=$("$@" 2>&1); then
    echo "ok   $label"
  else
    echo "FAIL $label"
    echo "$output"
    exit 1
  fi
}

run "eslint" npm run lint
run "prettier" npx prettier --check .
run "tsc" npx tsc -b
run "vitest" npm run test -- --reporter=dot
