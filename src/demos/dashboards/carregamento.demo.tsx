import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { CarregamentoDashboard } from "./carregamento";

export default defineDemo({
  id: "dashboard-carregamento",
  title: "Carregamento / skeletons",
  category: "Dashboards",
  description:
    "Estados de carregamento de um dashboard: esqueletos nos componentes, StPageSkeleton e loaders animados, alternados por botão, com filtro por categoria.",
  components: ["StPageSkeleton", "StChartSkeleton", "StLoaderBoxes", "StLoaderSquares", "StIndicatorCard", "StBarChart", "StTable"],
  keywords: ["carregamento", "loading", "skeleton", "loader", "aria-busy"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description: "Use \"Simular carregamento\" e troque o modo de carregamento; o filtro de categorias recalcula o conteúdo carregado.",
      props: ["loading", "StPageSkeleton", "StLoaderBoxes", "aria-busy"],
      layout: "full",
      render: () => <CarregamentoDashboard />,
    },
    {
      id: "mobile",
      title: "Variação mobile",
      description: "Coluna de 390px: grids por container query.",
      props: ["pinHeader={false}"],
      keywords: ["celular", "responsivo"],
      layout: "full",
      render: () => (
        <MobileFrame>
          <CarregamentoDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <CarregamentoDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
