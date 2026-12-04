import { StDonutChart } from "@/components/charts/st-donut-chart";
import { BRL, CANAIS } from "../_shared/data/graficos";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const style = { height: 280 };

function Cliques() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StDonutChart ariaLabel="Vendas por canal, com clique" data={CANAIS} style={style} formatValue={BRL} onChartClick={(p) => log(`Fatia: ${p.name}`)} />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-donut-chart",
  title: "StDonutChart",
  category: "Gráficos",
  description: "Gráfico de rosca acessível com total central, legenda, paletas e tema.",
  components: ["StDonutChart"],
  keywords: ["rosca", "pizza", "donut", "pie", "participação"],
  sections: [
    { id: "basico", title: "Básico", props: ["data", "formatValue"], render: () => <StDonutChart ariaLabel="Vendas por canal" data={CANAIS} style={style} formatValue={BRL} /> },
    {
      id: "total",
      title: "Total e rótulos",
      props: ["showTotal", "totalLabel", "showLabels", "showLegend"],
      render: () => (
        <DemoGrid cols={3}>
          <DemoItem label="Com total">
            <StDonutChart ariaLabel="Vendas por canal" data={CANAIS} style={style} showTotal totalLabel="Faturamento" formatValue={BRL} />
          </DemoItem>
          <DemoItem label="Com rótulos">
            <StDonutChart ariaLabel="Vendas por canal" data={CANAIS} style={style} showLabels showLegend={false} formatValue={BRL} />
          </DemoItem>
          <DemoItem label="Sem legenda nem total">
            <StDonutChart ariaLabel="Vendas por canal" data={CANAIS} style={style} showLegend={false} showTotal={false} />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "raio",
      title: "Raio",
      props: ["radius"],
      render: () => (
        <DemoGrid cols={2}>
          <StDonutChart ariaLabel="Rosca fina" data={CANAIS} style={style} radius={["65%", "75%"]} />
          <StDonutChart ariaLabel="Pizza" data={CANAIS} style={style} radius={[0, "70%"]} showTotal={false} />
        </DemoGrid>
      ),
    },
    {
      id: "cores",
      title: "Cores",
      props: ["colors", "colorRange", "data[].color"],
      render: () => (
        <DemoGrid cols={3}>
          <DemoItem label="Faixa de cores">
            <StDonutChart ariaLabel="Canais (faixa)" data={CANAIS} style={style} colorRange={{ from: "#bae6fd", to: "#0c4a6e" }} />
          </DemoItem>
          <DemoItem label="Paleta explícita">
            <StDonutChart ariaLabel="Canais (paleta)" data={CANAIS} style={style} colors={["#583894", "#0ea5e9", "#16a34a", "#f59e0b", "#e11d48"]} />
          </DemoItem>
          <DemoItem label="Cor por item">
            <StDonutChart ariaLabel="Canais (cores por item)" data={CANAIS.map((c, i) => (i === 0 ? { ...c, color: "#dc2626" } : c))} style={style} />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "temas",
      title: "Claro e escuro",
      props: ["theme"],
      render: () => (
        <DemoGrid cols={2}>
          <div className="rounded-md bg-white p-2"><StDonutChart ariaLabel="Canais (claro)" theme="light" data={CANAIS} style={style} /></div>
          <div className="rounded-md bg-neutral-900 p-2"><StDonutChart ariaLabel="Canais (escuro)" theme="dark" data={CANAIS} style={style} /></div>
        </DemoGrid>
      ),
    },
    { id: "cliques", title: "Cliques", props: ["onChartClick"], render: () => <Cliques /> },
    { id: "acessibilidade", title: "Acessibilidade (decal)", props: ["decal", "ariaDescription"], render: () => <StDonutChart ariaLabel="Vendas por canal" decal ariaDescription="Loja física lidera as vendas." data={CANAIS} style={style} /> },
    { id: "carregando", title: "Carregando", props: ["loading"], render: () => <StDonutChart ariaLabel="Vendas por canal" loading data={CANAIS} style={style} /> },
    { id: "vazio", title: "Sem dados", props: ["emptyText"], render: () => <StDonutChart ariaLabel="Vendas por canal" data={[]} style={{ height: 160 }} emptyText="Nenhuma venda registrada." /> },
  ],
});
