import { DollarSign, ShoppingCart, Users } from "lucide-react";
import { useState } from "react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function Cliques() {
  const { log, view } = useDemoLog();
  const [sel, setSel] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <StIndicatorCard
        title="Pedidos do dia"
        value="318"
        iconSrc={<ShoppingCart />}
        isSelected={sel}
        onClick={() => {
          setSel((s) => !s);
          log("Card clicado");
        }}
      />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-indicator-card",
  title: "StIndicatorCard",
  category: "Dados",
  description: "Card de indicador (KPI) com ícone, variação, modal de interpretação, seleção e loading.",
  components: ["StIndicatorCard"],
  keywords: ["kpi", "indicador", "métrica", "card", "variação"],
  sections: [
    { id: "basico", title: "Básico", props: ["title", "value", "meta"], render: () => <StIndicatorCard title="Faturamento" value="R$ 204.700,00" meta="Novembro de 2025" /> },
    {
      id: "icones",
      title: "Ícones e cores",
      props: ["iconSrc", "accent", "leftBorderColor"],
      render: () => (
        <DemoGrid cols={3}>
          <StIndicatorCard title="Faturamento" value="R$ 204.700,00" iconSrc={<DollarSign />} />
          <StIndicatorCard title="Clientes ativos" value="1.284" iconSrc={<Users />} accent="bg-emerald-100 text-emerald-700" leftBorderColor="border-l-emerald-600" />
          <StIndicatorCard title="Pedidos" value="318" iconSrc={<ShoppingCart />} accent="bg-amber-100 text-amber-700" leftBorderColor="border-l-amber-500" />
        </DemoGrid>
      ),
    },
    {
      id: "variacao",
      title: "Variação (trend)",
      props: ["trend.direction", "trend.positiveIsGood", "trend.context"],
      render: () => (
        <DemoGrid cols={3}>
          <StIndicatorCard title="Faturamento" value="R$ 204.700" trend={{ direction: "up", label: "+12,5%", context: "vs. mês anterior" }} />
          <StIndicatorCard title="Inadimplência" value="4,2%" trend={{ direction: "up", label: "+0,8 p.p.", context: "vs. mês anterior", positiveIsGood: false }} />
          <StIndicatorCard title="Ticket médio" value="R$ 643,70" trend={{ direction: "down", label: "-3,1%", context: "vs. mês anterior" }} />
          <StIndicatorCard title="Estoque" value="1.940 un." trend={{ direction: "neutral", label: "0%", context: "estável" }} />
        </DemoGrid>
      ),
    },
    {
      id: "modal",
      title: "Modal de interpretação",
      props: ["textModal", "modalTitle", "modalTriggerLabel"],
      render: () => (
        <StIndicatorCard
          title="NPS"
          value="72"
          iconSrc={<Users />}
          textModal="O NPS (Net Promoter Score) varia de -100 a 100. Acima de 50 indica excelência."
          modalTitle="Como interpretar o NPS"
          modalTriggerLabel="Ver explicação do NPS"
        />
      ),
    },
    { id: "cliques", title: "Card clicável e selecionado", props: ["onClick", "isSelected", "selectedClassName"], render: () => <Cliques /> },
    {
      id: "clique-com-modal",
      title: "Clicável com modal",
      props: ["onClick", "textModal"],
      render: () => {
        const Demo = () => {
          const { log, view } = useDemoLog();
          return (
            <div className="flex flex-col gap-3">
              <StIndicatorCard title="NPS" value="72" iconSrc={<Users />} textModal="Acima de 50 indica excelência." onClick={() => log("Card clicado")} />
              {view}
            </div>
          );
        };
        return <Demo />;
      },
    },
    {
      id: "loading",
      title: "Carregando",
      props: ["loading"],
      render: () => (
        <DemoItem label="loading">
          <StIndicatorCard loading title="Faturamento" value="R$ 0" iconSrc={<DollarSign />} meta="…" trend={{ direction: "up", label: "+1%" }} />
        </DemoItem>
      ),
    },
    { id: "vazio", title: "Sem valor", props: ["value=undefined"], render: () => <StIndicatorCard title="Faturamento" /> },
  ],
});
