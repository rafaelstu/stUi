import { StPyramidChart } from "@/components/charts/st-pyramid-chart";
import { FAIXAS_ETARIAS, POPULACAO_HOMENS, POPULACAO_MULHERES } from "../_shared/data/graficos";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const data = {
  labels: FAIXAS_ETARIAS,
  left: { name: "Homens", data: POPULACAO_HOMENS },
  right: { name: "Mulheres", data: POPULACAO_MULHERES },
};
const style = { height: 360 };

function Cliques() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StPyramidChart ariaLabel="População por faixa etária" data={data} style={style} onChartClick={(p) => log(`Clique: ${p.seriesName} / ${p.name}`)} />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-pyramid-chart",
  title: "StPyramidChart",
  category: "Gráficos",
  description: "Pirâmide de barras opostas (ex.: faixa etária por sexo) com legenda, totais e tema.",
  components: ["StPyramidChart"],
  keywords: ["pirâmide", "população", "faixa etária", "barras opostas"],
  sections: [
    { id: "basico", title: "Básico", props: ["data"], render: () => <StPyramidChart ariaLabel="População por faixa etária" data={data} style={style} /> },
    {
      id: "invertido",
      title: "Ordem invertida",
      props: ["inverse"],
      render: () => <StPyramidChart ariaLabel="População (primeira faixa no topo)" inverse data={data} style={style} />,
    },
    {
      id: "opcoes",
      title: "Valores, legenda e totais",
      props: ["showValues", "showLegend", "showTotals", "labelWidth", "barWidth"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="Sem valores nem totais">
            <StPyramidChart ariaLabel="População" showValues={false} showTotals={false} data={data} style={style} />
          </DemoItem>
          <DemoItem label="Sem legenda, barras largas">
            <StPyramidChart ariaLabel="População" showLegend={false} barWidth="90%" labelWidth={80} data={data} style={style} />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "cores",
      title: "Cores e itens personalizados",
      props: ["series.color", "data[].color", "data[].label", "formatValue"],
      render: () => (
        <StPyramidChart
          ariaLabel="População com destaque"
          style={style}
          formatValue={(v) => `${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`}
          data={{
            labels: FAIXAS_ETARIAS,
            left: { name: "Homens", color: "#0f766e", data: POPULACAO_HOMENS.map((value, i) => (i === 3 ? { value, color: "#dc2626", label: "pico" } : value)) },
            right: { name: "Mulheres", color: "#a21caf", data: POPULACAO_MULHERES },
          }}
        />
      ),
    },
    {
      id: "temas",
      title: "Claro e escuro",
      props: ["theme"],
      render: () => (
        <DemoGrid cols={2}>
          <div className="rounded-md bg-white p-2"><StPyramidChart ariaLabel="População (claro)" theme="light" data={data} style={style} /></div>
          <div className="rounded-md bg-neutral-900 p-2"><StPyramidChart ariaLabel="População (escuro)" theme="dark" data={data} style={style} /></div>
        </DemoGrid>
      ),
    },
    { id: "cliques", title: "Cliques", props: ["onChartClick"], render: () => <Cliques /> },
    { id: "acessibilidade", title: "Acessibilidade (decal)", props: ["decal", "ariaDescription"], render: () => <StPyramidChart ariaLabel="População" decal ariaDescription="Maior concentração entre 30 e 39 anos." data={data} style={style} /> },
    { id: "carregando", title: "Carregando", props: ["loading"], render: () => <StPyramidChart ariaLabel="População" loading data={data} style={style} /> },
    {
      id: "vazio",
      title: "Sem dados",
      props: ["emptyText"],
      render: () => (
        <StPyramidChart ariaLabel="População" data={{ labels: [], left: { name: "Homens", data: [] }, right: { name: "Mulheres", data: [] } }} style={{ height: 160 }} emptyText="Sem dados populacionais." />
      ),
    },
  ],
});
