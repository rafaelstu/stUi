import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { EducacaoDashboard } from "./educacao";

export default defineDemo({
  id: "dashboard-educacao",
  title: "Educação / quadrimestres",
  category: "Dashboards",
  description:
    "Médias, frequência e situação dos alunos por quadrimestre, filtrados por curso, turno e turma.",
  components: ["StPageLayout", "StIndicatorCard", "StLineChart", "StDonutChart", "StBarChart", "StTable", "FloatingLabelQuadrimestre", "FloatingLabelMultiSelect", "FloatingLabelAutocomplete"],
  keywords: ["educação", "escola", "quadrimestre", "notas", "frequência", "alunos"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description: "Escolha o quadrimestre (AAAA/Qn) para recalcular indicadores, gráficos e tabela; a evolução mostra todos os quadrimestres.",
      props: ["FloatingLabelQuadrimestre", "FloatingLabelMultiSelect", "StBarChart meta"],
      layout: "full",
      render: () => <EducacaoDashboard />,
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
          <EducacaoDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <EducacaoDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
