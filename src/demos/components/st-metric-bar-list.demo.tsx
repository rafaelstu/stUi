import { useState } from "react";
import { StMetricBarList, type StMetricBarListItem } from "@/components/st-metric-bar-list";
import { DemoGrid, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const metrics = [
  { title: "Total de atendimentos", text: "12.480" },
  { title: "Tempo médio", text: "4 min 32 s" },
  { title: "Satisfação", text: "92,4%" },
];
const items: StMetricBarListItem[] = [
  { label: "Cartão de crédito", value: 5400, valueLabel: { value: "5.400", percentage: "43,3%" } },
  { label: "Pix", value: 4100, valueLabel: { value: "4.100", percentage: "32,9%" } },
  { label: "Boleto", value: 2100, valueLabel: { value: "2.100", percentage: "16,8%" } },
  { label: "Transferência", value: 880, valueLabel: { value: "880", percentage: "7,0%" } },
];

function Cliques() {
  const { log, view } = useDemoLog();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <StMetricBarList
        list={{
          title: "Formas de pagamento",
          maxValue: 6000,
          items,
          selectedIndex: sel,
          onItemClick: (item, i) => {
            setSel(i === sel ? null : i);
            log(`Clique: ${String(item.label)}`);
          },
        }}
      />
      <DemoValue label="selectedIndex" value={sel} />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-metric-bar-list",
  title: "StMetricBarList",
  category: "Dados",
  description: "Métricas em destaque e lista de barras (inline ou empilhada) com meta, seleção e papéis ARIA.",
  components: ["StMetricBarList"],
  keywords: ["métricas", "lista de barras", "ranking", "progresso", "meta"],
  sections: [
    { id: "metricas", title: "Somente métricas", props: ["metrics"], render: () => <StMetricBarList metrics={metrics} /> },
    { id: "lista-inline", title: "Lista inline", props: ["list.variant"], render: () => <StMetricBarList list={{ title: "Formas de pagamento", maxValue: 6000, items, meta: "Últimos 30 dias" }} /> },
    { id: "lista-empilhada", title: "Lista empilhada", props: ['variant="stacked"'], render: () => <StMetricBarList list={{ title: "Formas de pagamento", maxValue: 6000, items, variant: "stacked" }} /> },
    {
      id: "completo",
      title: "Métricas + lista",
      props: ["metrics", "list", "classNames"],
      render: () => (
        <StMetricBarList
          metrics={metrics}
          list={{ title: "Formas de pagamento", maxValue: 6000, items }}
          classNames={{ metricBorderClassName: "border-emerald-600", metricTextClassName: "text-emerald-700", listBarColor: { fill: "#059669", empty: "#d1fae5" } }}
        />
      ),
    },
    {
      id: "meta",
      title: "Meta",
      props: ["list.target", "list.targetLabel"],
      render: () => (
        <DemoGrid cols={2}>
          <StMetricBarList list={{ title: "Inline com meta", maxValue: 6000, items, target: 4000, targetLabel: "Meta 4.000" }} />
          <StMetricBarList list={{ title: "Empilhada com meta", maxValue: 6000, items, variant: "stacked", target: 4000 }} />
        </DemoGrid>
      ),
    },
    { id: "meter", title: "Papel meter", props: ['barRole="meter"'], render: () => <StMetricBarList barRole="meter" list={{ title: "Formas de pagamento", maxValue: 6000, items }} /> },
    {
      id: "texto-acessivel",
      title: "Texto do valor",
      props: ["valueLabel", "ariaValueText"],
      render: () => (
        <StMetricBarList
          list={{
            title: "Metas atingidas",
            maxValue: 100,
            items: [
              { label: "Vendas", value: 87, valueLabel: "87%", ariaValueText: "87 por cento da meta" },
              { label: "Novos clientes", value: 54, valueLabel: "54%", ariaValueText: "54 por cento da meta" },
            ],
          }}
        />
      ),
    },
    { id: "cliques", title: "Cliques e seleção", props: ["onItemClick", "selectedIndex"], render: () => <Cliques /> },
    { id: "vazio", title: "Lista vazia", props: ["list.items=[]"], render: () => <StMetricBarList list={{ title: "Formas de pagamento", maxValue: 100, items: [] }} /> },
  ],
});
