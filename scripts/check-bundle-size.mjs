// Bundles a few real entry points the way an app would (react and react-dom external, minified, tree-shaken)
// and fails if their gzip size grows past the budget. Run after `pnpm lib:build`.
import { build } from "esbuild";
import { gzipSync } from "node:zlib";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "packages/cosmos-react/dist");

// [label, import line, budget in KB gzip]. Budgets sit about 25% above what was measured when they were set.
const cases = [
  ["button (subpath)", `export { Button } from "${dist}/button.js";`, null],
  ["badge (subpath)", `export { Badge } from "${dist}/badge.js";`, null],
  ["dialog (subpath)", `export { Dialog, DialogContent } from "${dist}/dialog.js";`, null],
  ["tabs (subpath)", `export { Tabs, TabsList, TabsTrigger, TabsContent } from "${dist}/tabs.js";`, null],
  ["Button via root barrel", `export { Button } from "${dist}/index.js";`, null],
];
const budgets = JSON.parse(process.env.BUDGETS ?? "null") ?? {};
const limits = {
  "button (subpath)": 13, "badge (subpath)": 12.5, "dialog (subpath)": 30, "tabs (subpath)": 23, "Button via root barrel": 13,
  ...budgets,
};

let failed = false;
for (const [label, contents] of cases) {
  const r = await build({
    stdin: { contents, resolveDir: root, loader: "js" },
    bundle: true, minify: true, write: false, format: "esm", platform: "browser",
    external: ["react", "react-dom", "react/jsx-runtime"], logLevel: "silent", treeShaking: true,
  });
  const kb = gzipSync(r.outputFiles[0].contents).length / 1024;
  const limit = limits[label];
  const ok = kb <= limit;
  failed ||= !ok;
  console.log(`${ok ? "ok  " : "FAIL"} ${label.padEnd(26)} ${kb.toFixed(1).padStart(6)} KB gzip (budget ${limit} KB)`);
}
process.exit(failed ? 1 : 0);
