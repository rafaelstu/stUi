import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { VendasDashboard } from "./vendas";

export default defineDemo({
  id: "dashboard-vendas",
  title: "Vendas / comercial",
  category: "Dashboards",
  description:
    "Painel comercial com filtros de período, região, canal e vendedor que recalculam KPIs, gráficos, ranking de produtos e tabela de pedidos.",
  components: [
    "StPageLayout",
    "StIndicatorCard",
    "StBarChart",
    "StDonutChart",
    "StBarListCard",
    "StTable",
    "FloatingLabelDateRangeCalendar",
    "FloatingLabelMultiSelect",
    "FloatingLabelAutocomplete",
    "Sheet",
    "Tooltip",
    "Toaster",
  ],
  keywords: ["vendas", "comercial", "faturamento", "pedidos", "ticket médio", "kpi", "filtro cruzado"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description:
        "Clique nos KPIs para trocar a métrica do gráfico; clique em uma barra (mês), fatia (canal) ou produto para filtrar a tabela. Clique em uma linha para abrir o detalhe do pedido.",
      props: ["StIndicatorCard onClick/isSelected", "StBarChart selectionMode=\"single\"", "StDonutChart onChartClick", "StBarListCard onItemClick", "StTable onRowClick"],
      keywords: ["cross filter", "drill down"],
      layout: "full",
      render: () => <VendasDashboard />,
    },
    {
      id: "mobile",
      title: "Variação mobile",
      description: "O mesmo dashboard numa coluna de 390px: os grids usam container queries e o cabeçalho rola junto.",
      props: ["pinHeader={false}"],
      keywords: ["celular", "responsivo", "container query"],
      layout: "full",
      render: () => (
        <MobileFrame>
          <VendasDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      description: "Wrapper com a classe `dark`; o donut recebe `theme=\"dark\"` explicitamente.",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <VendasDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
