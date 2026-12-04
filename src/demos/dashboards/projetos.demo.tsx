import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { ProjetosDashboard } from "./projetos";

export default defineDemo({
  id: "dashboard-projetos",
  title: "Projetos / kanban",
  category: "Dashboards",
  description:
    "Quadro kanban, calendário de entregas e tabela de tarefas, filtrados por período, projeto, responsável e prioridade.",
  components: ["StPageLayout", "StIndicatorCard", "StKanban", "StEventCalendar", "StBarChart", "StTable", "FloatingLabelDateRangeCalendar", "FloatingLabelMultiSelect", "FloatingLabelAutocomplete"],
  keywords: ["projetos", "kanban", "tarefas", "calendário", "sprint"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description: "Arraste os cards entre colunas (ou use o teclado): os indicadores, o calendário e a tabela refletem o novo status.",
      props: ["FloatingLabelDateRangeCalendar", "FloatingLabelMultiSelect", "StTable manualFiltering={false}"],
      layout: "full",
      render: () => <ProjetosDashboard />,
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
          <ProjetosDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <ProjetosDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
