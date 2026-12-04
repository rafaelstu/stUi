import { StChartSkeleton } from "@/components/st-chart-skeleton";
import { DemoGrid, DemoItem } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "st-chart-skeleton",
  title: "StChartSkeleton",
  category: "Loaders",
  description: "Placeholder de gráfico em barras (vertical ou horizontal) para evitar layout shift.",
  components: ["StChartSkeleton"],
  keywords: ["skeleton", "gráfico", "placeholder", "barras", "carregando"],
  sections: [
    {
      id: "padrao",
      title: "Padrão",
      props: [],
      render: () => <StChartSkeleton className="max-w-xl" />,
    },
    {
      id: "orientacao",
      title: "Orientação",
      props: ['orientation="vertical"', 'orientation="horizontal"'],
      render: () => (
        <DemoGrid cols={2}>
          {(["vertical", "horizontal"] as const).map((orientation) => (
            <DemoItem key={orientation} label={orientation}>
              <StChartSkeleton orientation={orientation} bars={5} />
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "barras",
      title: "Quantidade de barras",
      props: ["bars={4}", "bars={12}"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="bars=4"><StChartSkeleton bars={4} /></DemoItem>
          <DemoItem label="bars=12"><StChartSkeleton bars={12} /></DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "elementos",
      title: "Cabeçalho, eixo e legenda",
      props: ["showTitle={false}", "showAxis={false}", "showLegend"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="sem título e sem eixo"><StChartSkeleton showTitle={false} showAxis={false} /></DemoItem>
          <DemoItem label="com legenda"><StChartSkeleton showLegend /></DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "altura",
      title: "Altura do gráfico",
      props: ['chartHeightClass="h-32"', 'chartHeightClass="h-72"'],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="h-32"><StChartSkeleton chartHeightClass="h-32" /></DemoItem>
          <DemoItem label="h-72"><StChartSkeleton chartHeightClass="h-72" /></DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "estatico",
      title: "Estático e estilizado",
      props: ["static", "barClassName", "headerClassName"],
      render: () => <StChartSkeleton static barClassName="bg-primary/30" className="max-w-xl" />,
    },
    {
      id: "acessibilidade",
      title: "Rótulo e modo decorativo",
      props: ['ariaLabel="Carregando vendas..."', "decorative"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="ariaLabel"><StChartSkeleton ariaLabel="Carregando vendas..." bars={4} /></DemoItem>
          <DemoItem label="decorative"><StChartSkeleton decorative bars={4} /></DemoItem>
        </DemoGrid>
      ),
    },
  ],
});
