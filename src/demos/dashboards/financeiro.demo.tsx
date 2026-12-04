import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { FinanceiroDashboard } from "./financeiro";

export default defineDemo({
  id: "dashboard-financeiro",
  title: "Financeiro",
  category: "Dashboards",
  description:
    "Receitas x despesas, fluxo de caixa, despesas por categoria, execução orçamentária e lançamentos, filtrados por competência, centro de custo, conta e valor mínimo.",
  components: [
    "StPageLayout",
    "StIndicatorCard",
    "StCard",
    "StLineChart",
    "StBarChart",
    "StDonutChart",
    "StMetricBarList",
    "StTable",
    "FloatingLabelMonthRangeCalendar",
    "FloatingLabelMultiSelect",
    "FloatingLabelAutocomplete",
    "FloatingLabelInput",
  ],
  keywords: ["financeiro", "fluxo de caixa", "receitas", "despesas", "orçamento", "dre", "contas a pagar"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description:
        "Troque a competência (intervalo de meses), centros de custo, conta ou valor mínimo: KPIs, gráficos, orçamento e tabela são recalculados.",
      props: ["StLineChart variant=\"line\"", "StBarChart meta={0}", "StMetricBarList list.target", "StTable getRowTone", "meta.sum"],
      keywords: ["receitas x despesas", "saldo"],
      layout: "full",
      render: () => <FinanceiroDashboard />,
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode"],
      layout: "full",
      render: () => <FinanceiroDashboard theme="dark" labelSuffix="tema escuro" />,
    },
    {
      id: "mobile",
      title: "Variação mobile",
      props: ["pinHeader={false}"],
      keywords: ["celular", "responsivo"],
      layout: "full",
      render: () => (
        <MobileFrame>
          <FinanceiroDashboard labelSuffix="mobile" pinHeader={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
  ],
});
