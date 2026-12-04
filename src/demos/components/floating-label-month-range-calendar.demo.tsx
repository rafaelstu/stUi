import { useState } from "react";
import { FloatingLabelMonthRangeCalendar } from "@/components/inputs/floating-label-month-range-calendar";
import { MonthYearPicker } from "@/components/inputs/month-year-picker";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function Controlado() {
  const [v, setV] = useState<{ startDate: string | null; endDate: string | null }>({
    startDate: "2024-01-01",
    endDate: "2024-06-01",
  });
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelMonthRangeCalendar label="Competência" value={v} onChange={(n) => setV(n)} />
      <DemoValue label="value" value={v} />
    </div>
  );
}

function Picker() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <div className="w-fit rounded-md border p-2">
        <MonthYearPicker
          initial={new Date(2024, 4, 1)}
          minDate={new Date(2023, 0, 1)}
          maxDate={new Date(2025, 11, 31)}
          onPick={(d) => log(`onPick: ${d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}`)}
          onCancel={() => log("onCancel")}
          autoFocus={false}
        />
      </div>
      {view}
    </div>
  );
}

export default defineDemo({
  id: "floating-label-month-range-calendar",
  title: "FloatingLabelMonthRangeCalendar",
  category: "Inputs",
  description: "Seleção de intervalo de meses (competência), com presets, mínimo/máximo e seletor mês/ano.",
  components: ["FloatingLabelMonthRangeCalendar", "MonthYearPicker"],
  keywords: ["mês", "competência", "month range", "intervalo de meses", "month year picker"],
  sections: [
    {
      id: "nao-controlado",
      title: "Não controlado",
      props: ["label"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelMonthRangeCalendar label="Competência" />
        </div>
      ),
    },
    { id: "controlado", title: "Controlado", props: ["value", "onChange"], render: () => <Controlado /> },
    {
      id: "presets",
      title: "Presets",
      props: ["presets"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelMonthRangeCalendar label="Período" presets />
        </div>
      ),
    },
    {
      id: "min-max",
      title: "Mínimo e máximo",
      props: ["minDate", "maxDate"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelMonthRangeCalendar label="Exercício 2024" minDate="2024-01-01" maxDate="2024-12-01" />
        </div>
      ),
    },
    {
      id: "opcoes",
      title: "Calendário simples e sem rodapé",
      props: ["dualCalendar={false}", "showFooterActions={false}"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="dualCalendar=false">
            <FloatingLabelMonthRangeCalendar label="Um calendário" dualCalendar={false} />
          </DemoItem>
          <DemoItem label="showFooterActions=false">
            <FloatingLabelMonthRangeCalendar label="Confirma ao completar" showFooterActions={false} />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "erro-desabilitado",
      title: "Erro e desabilitado",
      props: ["error", "disabled"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelMonthRangeCalendar label="Competência" error="Escolha ao menos um mês." />
          <FloatingLabelMonthRangeCalendar label="Bloqueado" disabled value={["2024-01-01", "2024-03-01"]} />
        </DemoGrid>
      ),
    },
    {
      id: "month-year-picker",
      title: "MonthYearPicker (grade)",
      description: "Grade APG: setas movem, Enter escolhe o mês focado, PageUp/PageDown trocam o ano.",
      props: ["initial", "minDate", "maxDate", "onPick", "onCancel"],
      render: () => <Picker />,
    },
  ],
});
