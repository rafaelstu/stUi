import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { OperacoesDashboard } from "./operacoes";

export default defineDemo({
  id: "dashboard-operacoes",
  title: "Operações / logística",
  category: "Dashboards",
  description:
    "Entregas, SLA, custo de frete e ocorrências, filtrados por período, centro de distribuição, transportadora e status.",
  components: ["StPageLayout", "StIndicatorCard", "StLineChart", "StDonutChart", "StBarChart", "StTable", "FloatingLabelDateRangeCalendar", "FloatingLabelMultiSelect", "FloatingLabelAutocomplete"],
  keywords: ["operações", "logística", "entregas", "frete", "sla", "transportadora"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description: "Os filtros recalculam os indicadores, os gráficos e a tabela de remessas.",
      props: ["FloatingLabelDateRangeCalendar", "FloatingLabelMultiSelect", "StTable manualFiltering={false}"],
      layout: "full",
      render: () => <OperacoesDashboard />,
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
          <OperacoesDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <OperacoesDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
