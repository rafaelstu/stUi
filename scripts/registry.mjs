// Gera registry.json (shadcn) a partir dos exports de src/index.ts, seguindo os imports de cada componente.
import fs from "node:fs";
import path from "node:path";

// ui/* customizados que os St* precisam como estão; os demais vêm do shadcn de quem instala.
const SHIP_UI = new Set(["sidebar"]);
const IGNORE_NPM = new Set(["react", "react-dom"]);

const resolve = (from, spec) => {
  const base = spec.startsWith("@/") ? path.join("src", spec.slice(2)) : path.join(path.dirname(from), spec);
  for (const c of [base, ...[".tsx", ".ts", "/index.tsx", "/index.ts"].map((e) => base + e)]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  throw new Error(`import não resolvido: ${spec} em ${from}`);
};

function collect(entry) {
  const files = new Set(), npm = new Set(["cn"]), ui = new Set();
  const visit = (file) => {
    if (files.has(file)) return;
    files.add(file);
    if (file.endsWith(".css")) return;
    const src = fs.readFileSync(file, "utf8");
    for (const [, spec] of src.matchAll(/(?:import|export)\s[^"']*?from\s+["']([^"']+)["']|import\s+["']([^"']+)["']/g).map((m) => [m, m[1] ?? m[2]])) {
      const uiName = spec.match(/^@\/components\/ui\/([\w-]+)$/)?.[1];
      if (uiName && !SHIP_UI.has(uiName)) ui.add(uiName);
      else if (spec.startsWith(".") || spec.startsWith("@/")) visit(resolve(file, spec));
      else {
        const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (!IGNORE_NPM.has(pkg)) npm.add(pkg);
      }
    }
  };
  visit(entry);
  return { files, npm, ui };
}

const typeOf = (f) =>
  f.includes("/components/ui/") ? { type: "registry:ui" }
  : f.startsWith("src/components/") ? { type: "registry:component" }
  : f.startsWith("src/hooks/") ? { type: "registry:hook" }
  // shortcut: destino fixo em src/, assume projeto com @/* -> src/*; trocar se precisar suportar projeto sem src/.
  : { type: "registry:file", target: f };

const entries = [...fs.readFileSync("src/index.ts", "utf8").matchAll(/from\s+"\.\/(components\/[^"]+)"/g)]
  .map((m) => resolve("src/index.ts", "./" + m[1]))
  .filter((f) => !f.includes("/components/ui/"));
// Auxiliares (*-options, *.styles, a11y, busca) vão dentro do item que os usa, não viram item próprio.
const roots = entries.filter((e) => !/(-options|\.styles|chart-a11y|st-nav-search)\.tsx?$/.test(e));

const items = roots.map((entry) => {
  const { files, npm, ui } = collect(entry);
  const name = path.basename(entry).replace(/\.tsx?$/, "") === "index"
    ? path.basename(path.dirname(entry))
    : path.basename(entry).replace(/\.tsx?$/, "");
  return {
    name,
    type: "registry:component",
    title: name,
    dependencies: [...npm].sort(),
    registryDependencies: [...ui].sort(),
    files: [...files].sort().map((p) => ({ path: p, ...typeOf(p) })),
  };
});

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
fs.writeFileSync("registry.json", JSON.stringify({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: pkg.name,
  homepage: process.env.REGISTRY_HOMEPAGE ?? "https://example.com",
  items,
}, null, 2) + "\n");
console.log(`registry.json: ${items.length} itens -> ${items.map((i) => i.name).join(", ")}`);
