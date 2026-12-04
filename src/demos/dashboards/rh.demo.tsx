import { defineDemo } from "../_shared/types";
import { RhDashboard } from "./rh";

export default defineDemo({
  id: "dashboard-rh",
  title: "RH / pessoas",
  category: "Dashboards",
  description:
    "Headcount, admissões, desligamentos, turnover, pirâmide etária e quadro de colaboradores, filtrados por mês de referência, unidade, departamento e contrato.",
  components: [
    "StPageLayout",
    "StIndicatorCard",
    "StPyramidChart",
    "StBarChart",
    "StLineChart",
    "StDonutChart",
    "StTable",
    "FloatingLabelCalendar",
    "FloatingLabelMultiSelect",
    "FloatingLabelAutocomplete",
  ],
  keywords: ["rh", "recursos humanos", "pessoas", "headcount", "turnover", "pirâmide etária", "colaboradores"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description:
        "O mês de referência (MM/AAAA) define quem está ativo e a janela de 12 meses das movimentações.",
      props: ['FloatingLabelCalendar format="MMYYYY"', "StPyramidChart", 'StBarChart orientation="horizontal"', 'meta.pinned="start"'],
      layout: "full",
      render: () => <RhDashboard />,
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      description: "A pirâmide e o donut recebem `theme=\"dark\"` para os textos e legendas.",
      props: ['theme="dark"'],
      keywords: ["dark mode"],
      layout: "full",
      render: () => <RhDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
