#!/usr/bin/env bash
# Packs @cosmos-ds/react, installs the tarball into a brand-new Vite + React +
# Tailwind v4 app, and builds it. Fails if the published package would not work
# for a real consumer (missing dependencies, missing types, broken exports).
#
# Usage: scripts/smoke-test-package.sh [react-major]   (default: 19)
set -euo pipefail

REACT_MAJOR="${1:-19}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "==> Building and packing the package"
(cd "$ROOT/packages/cosmos-react" && npx tsup >/dev/null && npm pack --pack-destination "$WORK" --silent >/dev/null)
TARBALL="$(ls "$WORK"/cosmos-ds-react-*.tgz)"

echo "==> Creating a fresh consumer app (React $REACT_MAJOR)"
APP="$WORK/app"; mkdir -p "$APP/src"; cd "$APP"
cat > package.json <<'JSON'
{ "name": "consumer", "private": true, "type": "module" }
JSON
npm install --silent --no-audit --no-fund \
  "react@$REACT_MAJOR" "react-dom@$REACT_MAJOR" "@types/react@$REACT_MAJOR" "@types/react-dom@$REACT_MAJOR" \
  vite @vitejs/plugin-react tailwindcss@4 @tailwindcss/vite typescript react-hook-form "$TARBALL"

cat > vite.config.ts <<'TS'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
TS
echo '<!doctype html><div id="root"></div><script type="module" src="/src/main.tsx"></script>' > index.html
cat > src/index.css <<'CSS'
@import "tailwindcss";
@import "@cosmos-ds/react/styles.css";
@source "../node_modules/@cosmos-ds/react/dist";
CSS
cat > src/main.tsx <<'TSX'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { useForm } from 'react-hook-form'
import './index.css'
import { Button, Card, CardContent, Input, Badge, Tabs, TabsList, TabsTrigger, TabsContent } from '@cosmos-ds/react'
import { Switch } from '@cosmos-ds/react/switch'
import { CosmicAIIcon } from '@cosmos-ds/react/CosmicAIIcon'

function App() {
  const { register } = useForm<{ email: string }>()
  const ref = React.useRef<HTMLInputElement>(null)
  return (
    <Card><CardContent>
      <Input ref={ref} placeholder="plain" />
      <Input placeholder="email" {...register('email')} />
      <Badge>ok</Badge><Switch /><CosmicAIIcon size={16} />
      <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsContent value="a">x</TabsContent></Tabs>
      <Button>Go</Button>
    </CardContent></Card>
  )
}
ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
TSX
cat > tsconfig.json <<'JSON'
{ "compilerOptions": { "target": "ES2020", "module": "ESNext", "moduleResolution": "bundler", "jsx": "react-jsx",
  "strict": true, "skipLibCheck": true, "noEmit": true, "lib": ["ES2020", "DOM"], "types": ["vite/client"] },
  "include": ["src"] }
JSON

echo "==> Type-checking the consumer (uses the package's .d.ts files)"
npx tsc -p .
echo "==> Building the consumer"
npx vite build >/dev/null
echo "==> Checking the built CSS contains the package's classes and theme tokens"
grep -q -- "--primary" dist/assets/*.css
grep -q "bg-primary" dist/assets/*.css
echo "OK: @cosmos-ds/react works in a fresh React $REACT_MAJOR app"
