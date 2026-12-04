import { useEffect, useState, type ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";
import { loadSectionSource } from "./demo-source";

const tabClass =
  "px-3 py-2 text-xs font-medium text-muted-foreground outline-none data-[active]:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Exemplo com abas "Preview" / "Código". O código vem do próprio arquivo da demo
 * (`?raw`), então não há nada para copiar à mão. `code` explícito tem prioridade.
 */
export function DemoExample({
  file,
  sectionId,
  code,
  previewClassName,
  children,
}: {
  file: string;
  sectionId: string;
  code?: string;
  previewClassName?: string;
  children: ReactNode;
}) {
  const [source, setSource] = useState<string | null>(code ?? null);
  const [wanted, setWanted] = useState(false);

  // Só busca o fonte quando a aba "Código" é aberta.
  useEffect(() => {
    if (!wanted || source !== null) return;
    let cancelled = false;
    loadSectionSource(file, sectionId)
      .then((s) => !cancelled && setSource(s ?? ""))
      .catch(() => !cancelled && setSource(""));
    return () => {
      cancelled = true;
    };
  }, [wanted, source, file, sectionId]);

  return (
    <Tabs.Root defaultValue="preview" onValueChange={(v) => v === "code" && setWanted(true)}>
      <Tabs.List aria-label="Alternar entre preview e código" className="flex border-b">
        <Tabs.Tab value="preview" className={tabClass}>
          Preview
        </Tabs.Tab>
        <Tabs.Tab value="code" className={tabClass}>
          Código
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="preview" className={cn("bg-background", previewClassName)}>
        {children}
      </Tabs.Panel>
      <Tabs.Panel value="code" className="bg-muted/30">
        {source ? (
          <CodeBlock code={source} />
        ) : (
          <p className="p-4 text-xs text-muted-foreground">
            {source === "" ? "Código indisponível para este exemplo." : "Carregando…"}
          </p>
        )}
      </Tabs.Panel>
    </Tabs.Root>
  );
}
