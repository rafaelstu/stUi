import { Tabs } from "@base-ui/react/tabs";
import registry from "../../../registry.json";
import { CodeBlock } from "./code-block";

const tabClass =
  "px-3 py-2 text-xs font-medium text-muted-foreground outline-none data-[active]:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const RUNNERS = [
  ["pnpm", "pnpm dlx"],
  ["npm", "npx"],
  ["yarn", "yarn"],
  ["bun", "bunx --bun"],
] as const;

/** Itens do registry que exportam algum dos componentes da demo. */
export function registryItemsFor(components: string[] = []) {
  return registry.items
    .filter((i) => i.meta.exports.some((e) => components.includes(e)))
    .map((i) => i.name);
}

/** Comando `shadcn add` da demo, com uma aba por gerenciador de pacotes. */
export function InstallCommands({ components }: { components?: string[] }) {
  const items = registryItemsFor(components);
  if (!items.length) return null;

  // Mesma origem do site: funciona no localhost e no GitHub Pages sem URL fixa.
  const base = new URL(`${import.meta.env.BASE_URL}r/`, window.location.origin).href;
  const urls = items.map((name) => `${base}${name}.json`).join(" ");

  return (
    <section aria-labelledby="instalacao" className="flex flex-col gap-2">
      <h2 id="instalacao" className="text-lg font-semibold">
        Instalação
      </h2>
      <Tabs.Root defaultValue="pnpm" className="overflow-hidden rounded-lg border">
        <Tabs.List aria-label="Gerenciador de pacotes" className="flex border-b">
          {RUNNERS.map(([pm]) => (
            <Tabs.Tab key={pm} value={pm} className={tabClass}>
              {pm}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {RUNNERS.map(([pm, run]) => (
          <Tabs.Panel key={pm} value={pm} className="bg-muted/30">
            <CodeBlock code={`${run} shadcn@latest add ${urls}`} highlight={false} />
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </section>
  );
}
