#!/usr/bin/env bash

set -euo pipefail

echo "FlutterForge production validation"

echo "[1/7] Checking Node"
node --version

echo "[2/7] Checking npm"
npm --version

echo "[3/7] Installing dependencies"
npm ci

echo "[4/7] Type checking"
npm run typecheck

echo "[5/7] Running tests"
npm test -- --runInBand

echo "[6/7] Linting"
npm run lint

echo "[7/7] Production build"
npm run build

echo "Production validation completed successfully."
