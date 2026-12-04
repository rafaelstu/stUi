import { useState } from "react";
import { StLoaderBoxes } from "@/components/loaders/loader-boxes";
import { StLoaderSquares } from "@/components/loaders/loader-squares";
import { Button } from "@/components/ui/button";
import { DemoGrid, DemoItem } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function CarregamentoAlternavel() {
  const [carregando, setCarregando] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" className="w-fit" aria-pressed={carregando} onClick={() => setCarregando((v) => !v)}>
        {carregando ? "Concluir carregamento" : "Recarregar"}
      </Button>
      <div className="flex min-h-24 items-center justify-center rounded-lg border" aria-live="polite">
        {carregando ? (
          <StLoaderSquares label="Carregando pedidos..." />
        ) : (
          <p className="text-sm">6 pedidos carregados.</p>
        )}
      </div>
    </div>
  );
}

export default defineDemo({
  id: "st-loaders",
  title: "Loaders (boxes e squares)",
  category: "Loaders",
  description: "Animações de carregamento com `role=\"status\"`, rótulo acessível e respeito a prefers-reduced-motion.",
  components: ["StLoaderBoxes", "StLoaderSquares"],
  keywords: ["carregando", "loading", "animação", "caixas", "quadrados", "cobra", "snake"],
  sections: [
    {
      id: "boxes-tamanhos",
      title: "StLoaderBoxes: tamanhos",
      props: ['size="sm"', 'size="md"', 'size="lg"'],
      render: () => (
        <DemoGrid cols={3}>
          {(["sm", "md", "lg"] as const).map((size) => (
            <DemoItem key={size} label={`size="${size}"`}>
              <div className="flex min-h-40 items-center justify-center rounded-lg border">
                <StLoaderBoxes size={size} />
              </div>
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "squares-variantes",
      title: "StLoaderSquares: variantes",
      props: ['variant="squares"', 'variant="square-snake"'],
      render: () => (
        <DemoGrid cols={2}>
          {(["squares", "square-snake"] as const).map((variant) => (
            <DemoItem key={variant} label={`variant="${variant}"`}>
              <div className="flex min-h-24 items-center justify-center rounded-lg border">
                <StLoaderSquares variant={variant} />
              </div>
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "squares-tamanhos",
      title: "StLoaderSquares: tamanhos",
      props: ['size="sm"', 'size="md"'],
      render: () => (
        <DemoGrid cols={2}>
          {(["sm", "md"] as const).map((size) => (
            <DemoItem key={size} label={`size="${size}"`}>
              <div className="flex min-h-24 items-center justify-center rounded-lg border">
                <StLoaderSquares size={size} />
              </div>
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "rotulo",
      title: "Rótulo acessível",
      props: ['label="Importando clientes..."'],
      render: () => (
        <div className="flex gap-8">
          <StLoaderSquares label="Importando clientes..." />
          <StLoaderBoxes size="sm" label="Gerando relatório..." />
        </div>
      ),
    },
    {
      id: "decorativo",
      title: "Decorativo",
      description: "Com `decorative` (ou `label` vazio) o loader some da árvore de acessibilidade; use quando outro elemento já anuncia o estado.",
      props: ["decorative", "label={null}"],
      render: () => (
        <div className="flex items-center gap-3" role="status">
          <StLoaderSquares decorative size="sm" />
          <span className="text-sm">Sincronizando estoque…</span>
        </div>
      ),
    },
    {
      id: "alternar",
      title: "Alternando carregando/pronto",
      props: ["label", "role=\"status\""],
      render: () => <CarregamentoAlternavel />,
    },
    {
      id: "cor",
      title: "Cor customizada",
      description: "As cores vêm de variáveis CSS (padrão: primary e secondary do tema) e podem ser trocadas por classe.",
      props: [
        'className="[--st-loader-color:var(--destructive)]"',
        'className="[--st-loader-boxes-color:var(--chart-3)]"',
      ],
      render: () => (
        <div className="flex flex-wrap items-center gap-8">
          <StLoaderSquares className="[--st-loader-color:var(--destructive)] [--st-loader-color-alt:var(--chart-5)]" />
          <StLoaderSquares
            variant="square-snake"
            className="[--st-loader-color:var(--chart-3)] [--st-loader-color-alt:var(--chart-4)]"
          />
          <StLoaderBoxes className="[--st-loader-boxes-color:var(--chart-3)] [--st-loader-boxes-color-deep:var(--chart-2)]" />
        </div>
      ),
    },
  ],
});
