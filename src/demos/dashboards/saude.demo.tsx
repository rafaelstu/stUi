import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { SaudeDashboard } from "./saude";

export default defineDemo({
  id: "dashboard-saude",
  title: "Saúde / hospital",
  category: "Dashboards",
  description:
    "Atendimentos, tempo de espera, ocupação de leitos e satisfação, filtrados por período, unidade, especialidade e convênio.",
  components: ["StPageLayout", "StIndicatorCard", "StLineChart", "StDonutChart", "StBarChart", "StTable", "FloatingLabelDateRangeCalendar", "FloatingLabelMultiSelect", "FloatingLabelAutocomplete"],
  keywords: ["saúde", "hospital", "atendimentos", "leitos", "espera", "pacientes"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description: "Os filtros recalculam os indicadores, os gráficos e a tabela de atendimentos.",
      props: ["FloatingLabelDateRangeCalendar", "FloatingLabelMultiSelect", "StTable manualFiltering={false}"],
      layout: "full",
      render: () => <SaudeDashboard />,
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
          <SaudeDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <SaudeDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
