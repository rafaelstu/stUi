import { StLineChart } from "@/components/charts/st-line-chart";
import { BRL, MESES, VENDAS_2024, VENDAS_2025 } from "../_shared/data/graficos";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const style = { height: 280 };
const labels = MESES;
const um = [{ name: "Vendas 2025", values: VENDAS_2025 }];

function Cliques() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StLineChart
        ariaLabel="Vendas 2025, com clique"
        data={{ labels, series: um }}
        style={style}
        formatValue={BRL}
        onChartClick={(p) => log(`Clique: ${p.name} = ${BRL(Number(p.value))}`)}
      />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-line-chart",
  title: "StLineChart",
  category: "Gráficos",
  description: "Gráfico de linhas/áreas acessível com temas, zonas de valor, média e tooltips sincronizados.",
  components: ["StLineChart"],
  keywords: ["linha", "área", "line chart", "série temporal", "média", "zonas"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["data", "formatValue"],
      render: () => <StLineChart ariaLabel="Vendas mensais" data={{ labels, series: um }} style={style} formatValue={BRL} />,
    },
    {
      id: "variantes",
      title: "Variantes",
      props: ['variant="line"', 'variant="area"', 'variant="line-area"'],
      render: () => (
        <DemoGrid cols={3}>
          {(["line", "area", "line-area"] as const).map((v) => (
            <DemoItem key={v} label={v}>
              <StLineChart ariaLabel={`Vendas (${v})`} variant={v} data={{ labels, series: um }} style={{ height: 220 }} formatValue={BRL} />
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "temas",
      title: "Temas de cor",
      props: ["theme"],
      render: () => (
        <DemoGrid cols={3}>
          {(["sky", "teal", "green", "violet", "amber", "rose"] as const).map((t) => (
            <DemoItem key={t} label={t}>
              <StLineChart ariaLabel={`Vendas (tema ${t})`} theme={t} data={{ labels, series: um }} style={{ height: 200 }} formatValue={BRL} />
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "multiplas-series",
      title: "Múltiplas séries",
      props: ["data.series[]"],
      render: () => (
        <StLineChart
          ariaLabel="Vendas 2024 e 2025"
          style={style}
          formatValue={BRL}
          data={{ labels, series: [{ name: "2024", values: VENDAS_2024 }, { name: "2025", values: VENDAS_2025 }] }}
        />
      ),
    },
    {
      id: "media",
      title: "Linha de média",
      props: ["average", "averageLabel", "averageLine"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="Média automática com rótulo">
            <StLineChart
              ariaLabel="Vendas com média"
              data={{ labels, series: um }}
              style={style}
              formatValue={BRL}
              averageLine={{ label: { show: true } }}
            />
          </DemoItem>
          <DemoItem label="Meta fixa, sem automática">
            <StLineChart
              ariaLabel="Vendas com meta de 150 mil"
              data={{ labels, series: um }}
              style={style}
              formatValue={BRL}
              average={150000}
              averageLabel="Meta"
              averageLine={{ lineStyle: { color: "#dc2626", type: "solid" }, label: { show: true } }}
            />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "zonas",
      title: "Zonas de valor",
      props: ["valueZones"],
      render: () => (
        <StLineChart
          ariaLabel="Vendas por faixa de desempenho"
          data={{ labels, series: um }}
          style={style}
          formatValue={BRL}
          valueZones={[
            { max: 120000, color: "#dc2626" },
            { min: 120000, max: 160000, color: "#f59e0b" },
            { min: 160000, color: "#16a34a" },
          ]}
        />
      ),
    },
    {
      id: "lacunas",
      title: "Valores ausentes",
      props: ["values com null"],
      render: () => (
        <StLineChart
          ariaLabel="Vendas com meses sem registro"
          data={{ labels: MESES.slice(0, 8), series: [{ name: "Vendas", values: [118400, 96200, null, 142100, null, 156300, 149900, 163400] }] }}
          style={style}
          formatValue={BRL}
        />
      ),
    },
    {
      id: "modo-de-cor",
      title: "Claro e escuro",
      props: ["colorMode"],
      render: () => (
        <DemoGrid cols={2}>
          <div className="rounded-md bg-white p-2">
            <StLineChart ariaLabel="Vendas (claro)" colorMode="light" data={{ labels, series: um }} style={{ height: 220 }} formatValue={BRL} />
          </div>
          <div className="rounded-md bg-neutral-900 p-2">
            <StLineChart ariaLabel="Vendas (escuro)" colorMode="dark" data={{ labels, series: um }} style={{ height: 220 }} formatValue={BRL} />
          </div>
        </DemoGrid>
      ),
    },
    {
      id: "grupo",
      title: "Tooltips sincronizados",
      props: ["group"],
      render: () => (
        <DemoGrid cols={2}>
          <StLineChart ariaLabel="Vendas 2025" group="demo-vendas" data={{ labels, series: um }} style={{ height: 220 }} formatValue={BRL} />
          <StLineChart
            ariaLabel="Vendas 2024"
            group="demo-vendas"
            theme="violet"
            data={{ labels, series: [{ name: "Vendas 2024", values: VENDAS_2024 }] }}
            style={{ height: 220 }}
            formatValue={BRL}
          />
        </DemoGrid>
      ),
    },
    { id: "cliques", title: "Cliques", props: ["onChartClick"], render: () => <Cliques /> },
    {
      id: "acessibilidade",
      title: "Acessibilidade (decal)",
      props: ["decal", "ariaDescription"],
      render: () => (
        <StLineChart
          ariaLabel="Vendas 2024 e 2025 com padrões"
          ariaDescription="Vendas crescem ao longo do ano em ambos os períodos."
          decal
          style={style}
          formatValue={BRL}
          data={{ labels, series: [{ name: "2024", values: VENDAS_2024 }, { name: "2025", values: VENDAS_2025 }] }}
        />
      ),
    },
    { id: "carregando", title: "Carregando", props: ["loading"], render: () => <StLineChart ariaLabel="Vendas" loading data={{ labels, series: um }} style={style} /> },
    {
      id: "vazio",
      title: "Sem dados",
      props: ["emptyText"],
      render: () => <StLineChart ariaLabel="Vendas" data={{ labels: [], series: [] }} style={{ height: 160 }} emptyText="Sem vendas registradas." />,
    },
  ],
});
