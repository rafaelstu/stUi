import { createElement } from "react";
import { cn } from "@/lib/utils";
import { DemoExample } from "./_shared/demo-example";
import { DEMO_CATEGORIES, type DemoDefinition } from "./_shared/types";

// Toda demo é um arquivo `*.demo.tsx` com `export default defineDemo({...})`:
// basta criar o arquivo para ela aparecer no app (e no teste de fumaça).
const modules = import.meta.glob<{ default: DemoDefinition }>(
  "./**/*.demo.tsx",
  { eager: true },
);

/**
 * Envolve o `render` de cada seção em abas Preview/Código (o código vem do
 * `?raw` do próprio arquivo). Usa `layout: "full"` para o App não pôr padding
 * por fora: o padding do preview é aplicado dentro da aba.
 */
function withCodeTabs(demo: DemoDefinition, file: string): DemoDefinition {
  return {
    ...demo,
    sections: demo.sections.map((s) => ({
      ...s,
      layout: "full",
      code: undefined, // exibido na aba "Código"
      render: () =>
        createElement(DemoExample, {
            file,
            sectionId: s.id,
            code: s.code?.trim(),
            previewClassName: cn(
              s.layout !== "full" && "p-4 sm:p-6",
              s.layout === "center" && "flex justify-center",
            ),
            // oxlint-disable-next-line react/no-children-prop -- createElement sem JSX (arquivo .ts)
            children: s.render(),
        }),
    })),
  };
}

export const demos: DemoDefinition[] = Object.entries(modules)
  .map(([file, m]) => withCodeTabs(m.default, file))
  .sort(
    (a, b) =>
      DEMO_CATEGORIES.indexOf(a.category) - DEMO_CATEGORIES.indexOf(b.category) ||
      a.title.localeCompare(b.title, "pt-BR"),
  );
