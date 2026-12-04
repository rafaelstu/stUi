import { useState } from "react";
import { StBarListCard } from "@/components/st-bar-list-card";
import { RANKING_UNIDADES } from "../_shared/data/graficos";
import { DemoGrid, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import { Button } from "@/components/ui/button";

const itens = RANKING_UNIDADES;
const pct = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

function Cliques() {
  const { log, view } = useDemoLog();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <StBarListCard
        title="Ocupação por unidade"
        items={itens}
        maxValue={100}
        valueFormatter={pct}
        selectedIndex={sel}
        onItemClick={(item, i) => {
          setSel(i === sel ? null : i);
          log(`Clique: ${item.label}`);
        }}
      />
      <DemoValue label="selectedIndex" value={sel} />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-bar-list-card",
  title: "StBarListCard",
  category: "Dados",
  description: "Card com lista ranqueada de barras horizontais, meta, seleção e papéis ARIA de medidor.",
  components: ["StBarListCard"],
  keywords: ["ranking", "lista de barras", "progresso", "meta", "card"],
  sections: [
    { id: "basico", title: "Básico", props: ["title", "items"], render: () => <StBarListCard title="Ocupação por unidade" items={itens} maxValue={100} valueFormatter={pct} /> },
    {
      id: "subtitulo-acoes",
      title: "Subtítulo e ações",
      props: ["subtitle", "actions", "titleAs"],
      render: () => (
        <StBarListCard
          title="Ocupação por unidade"
          subtitle="Média dos últimos 30 dias"
          titleAs="h2"
          actions={<Button size="sm" variant="outline">Exportar</Button>}
          items={itens}
          maxValue={100}
          valueFormatter={pct}
        />
      ),
    },
    { id: "meta", title: "Meta", props: ["target", "targetLabel"], render: () => <StBarListCard title="Ocupação por unidade" items={itens} maxValue={100} target={75} targetLabel="Meta 75%" valueFormatter={pct} /> },
    {
      id: "cores",
      title: "Cores",
      props: ["color"],
      render: () => (
        <DemoGrid cols={2}>
          <StBarListCard title="Cor sólida" items={itens.slice(0, 4)} maxValue={100} color="#7c3aed" valueFormatter={pct} />
          <StBarListCard title="Gradiente" items={itens.slice(0, 4)} maxValue={100} color={{ colorFrom: "#fbbf24", colorTo: "#dc2626" }} valueFormatter={pct} />
        </DemoGrid>
      ),
    },
    {
      id: "valor-customizado",
      title: "Valor customizado",
      props: ["renderValue", "valueFormatter"],
      render: () => (
        <StBarListCard
          title="Faturamento por unidade (R$ mil)"
          items={itens.map((i) => ({ ...i, value: Math.round(i.value * 12) }))}
          renderValue={(item) => <strong>{item.value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} mil</strong>}
        />
      ),
    },
    { id: "meter", title: "Papel meter", props: ['barRole="meter"'], render: () => <StBarListCard title="Ocupação por unidade" barRole="meter" items={itens.slice(0, 4)} maxValue={100} valueFormatter={pct} /> },
    { id: "cliques", title: "Cliques e seleção", props: ["onItemClick", "selectedIndex"], render: () => <Cliques /> },
    { id: "rolagem", title: "Lista com rolagem", props: ["listClassName"], render: () => <StBarListCard title="Muitas unidades" listClassName="max-h-48 overflow-y-auto" items={[...itens, ...itens.map((i) => ({ ...i, label: `${i.label} II`, value: i.value - 10 }))]} maxValue={100} valueFormatter={pct} /> },
    { id: "vazio", title: "Vazio", props: ["emptyText"], render: () => <StBarListCard title="Ocupação por unidade" items={[]} emptyText="Nenhuma unidade cadastrada." /> },
  ],
});
