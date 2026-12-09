#!/usr/bin/env node
/**
 * Generates the machine-readable design-system manifest consumed by AI tools:
 *
 *   packages/cosmos-react/registry.json   structured component registry
 *   packages/cosmos-react/llms.txt        short index (llmstxt.org convention)
 *   packages/cosmos-react/llms-full.txt   complete reference, one section per component
 *   public/llms.txt, public/llms-full.txt copies served by the docs site
 *
 * Facts (exports, categories, variants) are read from the source so they cannot drift;
 * prose (description, whenToUse, example) comes from packages/cosmos-react/registry/meta.json.
 *
 *   node scripts/generate-registry.mjs          write files
 *   node scripts/generate-registry.mjs --check  fail if committed files are stale (used by CI)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const uiDir = resolve(root, "src/app/components/ui");
const pkgDir = resolve(root, "packages/cosmos-react");
const pkg = JSON.parse(readFileSync(resolve(pkgDir, "package.json"), "utf8"));
const meta = JSON.parse(readFileSync(resolve(pkgDir, "registry/meta.json"), "utf8"));
const checkOnly = process.argv.includes("--check");

// ---- categories from index.ts section banners --------------------------------
const index = readFileSync(resolve(uiDir, "index.ts"), "utf8").split("\n");
const categoryOf = {};
let category = null;
for (let i = 0; i < index.length; i++) {
  const m = index[i].match(/^\/\/ ([A-Z][A-Z ]+?)(?::|$)/);
  if (m && index[i - 1]?.startsWith("// ====")) category = m[1].trim().toLowerCase();
  const e = index[i].match(/^export \* from "\.\/(.+)";/);
  if (e && category) categoryOf[e[1]] = category;
}
const categoryLabel = {
  atoms: "Atoms", molecules: "Molecules", organisms: "Organisms", "custom components": "Custom",
  enterprise: "Enterprise", interactions: "Interactions", "cosmic ai": "AI",
};

// ---- per-file facts ------------------------------------------------------------
function exportsOf(src) {
  const names = new Set();
  for (const m of src.matchAll(/export\s*\{([^}]*)\}/g))
    for (const part of m[1].split(",")) {
      const n = part.trim().split(/\s+as\s+/).pop().replace(/^type\s+/, "").trim();
      if (n && !/^type\s/.test(part.trim())) names.add(n);
    }
  for (const m of src.matchAll(/export\s+(?:const|function|class)\s+([A-Za-z0-9_]+)/g)) names.add(m[1]);
  return [...names].filter((n) => /^[A-Z]/.test(n) || /Variants$/.test(n));
}

function variantsOf(src) {
  const out = {};
  const start = src.search(/variants:\s*\{/);
  if (start === -1) return out;
  let depth = 0, i = src.indexOf("{", start), j = i;
  for (; j < src.length; j++) {
    if (src[j] === "{") depth++;
    if (src[j] === "}" && --depth === 0) break;
  }
  const block = src.slice(i + 1, j);
  for (const g of block.matchAll(/(\w+):\s*\{([\s\S]*?)\n\s{6}\}/g)) {
    const keys = [...g[2].matchAll(/^\s{8}(?:"([^"]+)"|([A-Za-z0-9_]+)):/gm)].map((k) => k[1] ?? k[2]);
    if (keys.length) out[g[1]] = keys;
  }
  const dv = src.match(/defaultVariants:\s*\{([\s\S]*?)\}/);
  const defaults = {};
  if (dv) for (const d of dv[1].matchAll(/(\w+):\s*["']?([\w-]+)["']?/g)) defaults[d[1]] = d[2];
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { options: v, default: defaults[k] }]));
}

const slug = (file) => file; // deep-import path equals the file name
const components = Object.keys(categoryOf)
  .filter((f) => meta[f])
  .map((file) => {
    const ext = ["tsx", "ts"].find((e) => existsSync(resolve(uiDir, `${file}.${e}`)));
    const src = readFileSync(resolve(uiDir, `${file}.${ext}`), "utf8");
    const exp = exportsOf(src);
    return {
      id: file,
      category: categoryLabel[categoryOf[file]] ?? categoryOf[file],
      import: `@cosmos-ds/react/${slug(file)}`,
      exports: exp.filter((n) => !/Variants$/.test(n)),
      description: meta[file].description,
      whenToUse: meta[file].whenToUse,
      variants: variantsOf(src),
      example: meta[file].example ?? null,
      source: `src/app/components/ui/${file}.${ext}`,
    };
  })
  .sort((a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id));

const missingMeta = Object.keys(categoryOf).filter((f) => !meta[f]);
if (missingMeta.length) {
  console.error(`registry/meta.json is missing entries for: ${missingMeta.join(", ")}`);
  process.exit(1);
}

const rules = [
  "Import from '@cosmos-ds/react' (barrel) or a deep path like '@cosmos-ds/react/button'.",
  "Load the stylesheet once: @import \"@cosmos-ds/react/styles.css\"; and add @source for node_modules/@cosmos-ds/react/dist so Tailwind generates the classes.",
  "Style with semantic tokens (bg-background, text-foreground, bg-primary, text-muted-foreground, border-border). Never hard-code hex colours; dark mode is automatic via the .dark class.",
  "Every icon-only control needs an accessible name: use IconButton (label is required) or aria-label.",
  "Every form control needs a visible Label (htmlFor/id) or aria-label.",
  "Heading levels must not skip; use <PageHeader> for the page h1 and Heading level={2..6} below it. Visual size is separate from level.",
  "Use `variant` and `size` props instead of className overrides; use className only for layout (margin, width).",
  "Components forward refs and spread remaining props onto the root element; compose with `asChild` where offered.",
  "Do not use text-muted-foreground with opacity modifiers (e.g. /50); it falls below WCAG AA contrast.",
  "Prefer composition: Card + CardHeader/CardContent, Dialog + DialogTrigger/DialogContent/DialogTitle.",
];

const registry = {
  $schema: "https://github.com/specialkartik1993/Cosmosdesignsystem/blob/main/packages/cosmos-react/registry/README.md",
  name: pkg.name,
  version: pkg.version,
  description: "Machine-readable index of every Cosmos Design System component.",
  install: `npm install ${pkg.name}`,
  stylesheet: `${pkg.name}/styles.css`,
  rules,
  categories: Object.fromEntries(
    Object.values(categoryLabel).map((l) => [l, components.filter((c) => c.category === l).map((c) => c.id)]),
  ),
  components,
};

// ---- text outputs ---------------------------------------------------------------
const repo = pkg.homepage;
const byCat = (l) => components.filter((c) => c.category === l);
let short = `# ${pkg.name}\n\n> Cosmos Design System: ${components.length} accessible, themeable React components (atoms, molecules, organisms, enterprise, interactions, AI) built on Radix UI and Tailwind CSS v4. Version ${pkg.version}.\n\nInstall: \`npm install ${pkg.name}\`. Import from the barrel (\`import { Button } from "${pkg.name}"\`) or deep paths (\`${pkg.name}/button\`).\n\n## Rules for generating code\n\n${rules.map((r) => `- ${r}`).join("\n")}\n`;
for (const l of Object.values(categoryLabel)) {
  const list = byCat(l);
  if (!list.length) continue;
  short += `\n## ${l}\n\n${list.map((c) => `- [${c.exports[0] ?? c.id}](${repo}/blob/main/${c.source}): ${c.description}`).join("\n")}\n`;
}
short += `\n## Optional\n\n- [Full reference](llms-full.txt): every component with exports, variants, when to use and an example.\n- [registry.json](registry.json): the same data as JSON.\n- [Changelog](${repo}/blob/main/packages/cosmos-react/CHANGELOG.md)\n`;

let full = `# ${pkg.name} v${pkg.version}: complete component reference\n\n${rules.map((r) => `- ${r}`).join("\n")}\n`;
for (const l of Object.values(categoryLabel)) {
  const list = byCat(l);
  if (!list.length) continue;
  full += `\n\n# ${l}\n`;
  for (const c of list) {
    full += `\n## ${c.exports[0] ?? c.id}\n\n${c.description}\n\n- Import: \`import { ${c.exports.slice(0, 6).join(", ")} } from "${c.import}"\`\n- Exports: ${c.exports.join(", ")}\n- When to use: ${c.whenToUse}\n`;
    for (const [k, v] of Object.entries(c.variants))
      full += `- ${k}: ${v.options.join(" | ")}${v.default ? ` (default: ${v.default})` : ""}\n`;
    if (c.example) full += `\n\`\`\`tsx\n${c.example}\n\`\`\`\n`;
  }
}

const outputs = {
  [resolve(pkgDir, "registry.json")]: JSON.stringify(registry, null, 2) + "\n",
  [resolve(pkgDir, "llms.txt")]: short,
  [resolve(pkgDir, "llms-full.txt")]: full,
  [resolve(root, "public/llms.txt")]: short,
  [resolve(root, "public/llms-full.txt")]: full,
  [resolve(root, "public/registry.json")]: JSON.stringify(registry, null, 2) + "\n",
};

let stale = [];
for (const [path, content] of Object.entries(outputs)) {
  if (checkOnly) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== content) stale.push(path.replace(root + "/", ""));
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}
if (checkOnly) {
  if (stale.length) {
    console.error(`Registry is out of date. Run: pnpm registry\n  ${stale.join("\n  ")}`);
    process.exit(1);
  }
  console.log("Registry is up to date.");
} else {
  console.log(`Wrote registry for ${components.length} components.`);
}
