#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node -e 'if (Number(process.versions.node.split(".")[0]) < 24) throw Error("Use Node 24 LTS")'
if [[ ! -e .env ]]; then cp .env.example .env; fi
if node -e 'process.exit(require("./package.json").dependencies.recharts ? 0 : 1)'; then
  npm ci --include=dev
else
  npm install --include=dev recharts@3 react-is@$(node -p 'require("./package.json").dependencies.react')
fi
npx prisma validate
npx prisma generate
npx next typegen
npx tsc --noEmit
echo "Set .env credentials, then run npx prisma migrate dev --name init and npm run dev."
