import { StBarChart, type StBarChartSelectionItem } from "@/components/charts/st-bar-chart";
import { BRL, DEVOLUCOES, MESES, PERCENT, VENDAS_2024, VENDAS_2025 } from "../_shared/data/graficos";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import { useState } from "react";

const base = { labels: MESES.slice(0, 6), series: [{ name: "Vendas 2025", data: VENDAS_2025.slice(0, 6) }] };
const style = { height: 280 };

function Cliques() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StBarChart
        ariaLabel="Vendas por mês, com clique"
        data={base}
        style={style}
        valueFormatter={BRL}
        onChartClick={(p) => log(`Clique: ${p.name} = ${BRL(Number(p.value))}`)}
      />
      {view}
    </div>
  );
}

function Selecao() {
  const [sel, setSel] = useState<StBarChartSelectionItem[]>([]);
  return (
    <div className="flex flex-col gap-3">
      <StBarChart
        ariaLabel="Vendas por mês, com seleção múltipla"
        data={base}
        style={style}
        selectionMode="multiple"
        valueFormatter={BRL}
        onSelectionChange={setSel}
      />
      <DemoValue label="Seleção" value={sel} />
    </div>
  );
}

export default defineDemo({
  id: "st-bar-chart",
  title: "StBarChart",
  category: "Gráficos",
  description: "Gráfico de barras (ECharts) acessível: multi-séries, empilhado, horizontal, meta e seleção.",
  components: ["StBarChart"],
  keywords: ["barras", "coluna", "bar chart", "empilhado", "meta", "gráfico"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["data", "valueFormatter"],
      render: () => <StBarChart ariaLabel="Vendas mensais" data={base} style={style} valueFormatter={BRL} />,
    },
    {
      id: "multiplas-series",
      title: "Múltiplas séries",
      props: ["data.series[]", "color"],
      render: () => (
        <StBarChart
          ariaLabel="Vendas 2024 e 2025"
          style={style}
          valueFormatter={BRL}
          color={["#583894", "#0ea5e9"]}
          data={{
            labels: MESES,
            series: [
              { name: "2024", data: VENDAS_2024 },
              { name: "2025", data: VENDAS_2025 },
            ],
          }}
        />
      ),
    },
    {
      id: "empilhado",
      title: "Empilhado",
      props: ["series[].stack"],
      render: () => (
        <StBarChart
          ariaLabel="Vendas e devoluções empilhadas"
          style={style}
          valueFormatter={BRL}
          data={{
            labels: MESES.slice(0, 8),
            series: [
              { name: "Vendas líquidas", stack: "total", data: VENDAS_2025.slice(0, 8).map((v, i) => v - DEVOLUCOES[i]) },
              { name: "Devoluções", stack: "total", data: DEVOLUCOES.slice(0, 8) },
            ],
          }}
        />
      ),
    },
    {
      id: "horizontal",
      title: "Horizontal",
      props: ['orientation="horizontal"'],
      render: () => (
        <StBarChart
          ariaLabel="Vendas por mês (horizontal)"
          orientation="horizontal"
          style={{ height: 320 }}
          valueFormatter={BRL}
          data={base}
        />
      ),
    },
    {
      id: "meta",
      title: "Linha de meta",
      props: ["meta", "metaLabel", "metaLine"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="Meta simples">
            <StBarChart ariaLabel="Vendas com meta" data={base} style={style} valueFormatter={BRL} meta={140000} metaLabel="Meta mensal" />
          </DemoItem>
          <DemoItem label="Meta com rótulo e estilo">
            <StBarChart
              ariaLabel="Vendas com meta destacada"
              data={base}
              style={style}
              valueFormatter={BRL}
              meta={140000}
              metaLabel="Meta"
              metaLine={{ lineStyle: { color: "#dc2626", type: "solid", width: 2 }, label: { show: true, position: "insideEndTop" } }}
            />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "faixa-de-cores",
      title: "Faixa de cores",
      props: ["colorRange"],
      render: () => (
        <StBarChart
          ariaLabel="Vendas com gradiente de cores"
          data={base}
          style={style}
          valueFormatter={BRL}
          colorRange={{ from: "#a7f3d0", to: "#065f46" }}
        />
      ),
    },
    {
      id: "temas",
      title: "Temas claro e escuro",
      props: ['theme="light"', 'theme="dark"'],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="Claro">
            <div className="rounded-md bg-white p-2">
              <StBarChart ariaLabel="Vendas (tema claro)" theme="light" data={base} style={style} />
            </div>
          </DemoItem>
          <DemoItem label="Escuro">
            <div className="rounded-md bg-neutral-900 p-2">
              <StBarChart ariaLabel="Vendas (tema escuro)" theme="dark" data={base} style={style} />
            </div>
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "percentual",
      title: "Formato percentual",
      props: ["valueFormatter"],
      render: () => (
        <StBarChart
          ariaLabel="Taxa de conversão por mês"
          style={style}
          valueFormatter={PERCENT}
          data={{ labels: MESES.slice(0, 6), series: [{ name: "Conversão", data: [2.4, 3.1, 2.8, 3.6, 4.2, 3.9] }] }}
        />
      ),
    },
    { id: "cliques", title: "Cliques", props: ["onChartClick"], render: () => <Cliques /> },
    { id: "selecao", title: "Seleção de barras", props: ['selectionMode="multiple"', "onSelectionChange"], render: () => <Selecao /> },
    {
      id: "acessibilidade",
      title: "Acessibilidade (decal e tabela)",
      props: ["decal", "ariaDescription", "dataTableCaption"],
      render: () => (
        <StBarChart
          ariaLabel="Vendas 2024 e 2025 com padrões"
          ariaDescription="Comparativo semestral de vendas entre 2024 e 2025."
          dataTableCaption="Vendas por mês"
          decal
          style={style}
          valueFormatter={BRL}
          data={{
            labels: MESES.slice(0, 6),
            series: [
              { name: "2024", data: VENDAS_2024.slice(0, 6) },
              { name: "2025", data: VENDAS_2025.slice(0, 6) },
            ],
          }}
        />
      ),
    },
    {
      id: "carregando",
      title: "Carregando",
      props: ["loading", "loadingText"],
      render: () => <StBarChart ariaLabel="Vendas" loading data={base} style={style} />,
    },
    {
      id: "vazio",
      title: "Sem dados",
      props: ["emptyText"],
      render: () => (
        <StBarChart ariaLabel="Vendas" data={{ labels: [], series: [] }} style={{ height: 160 }} emptyText="Nenhuma venda no período." />
      ),
    },
  ],
});
