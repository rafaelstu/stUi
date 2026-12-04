import { useState } from "react";
import { FloatingLabelDateRangeCalendar } from "@/components/inputs/floating-label-date-range-calendar";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function Controlado() {
  const [v, setV] = useState<{ startDate: string | null; endDate: string | null }>({
    startDate: "2024-03-01",
    endDate: "2024-03-15",
  });
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelDateRangeCalendar label="Período" value={v} onChange={(n) => setV(n)} />
      <DemoValue label="value" value={v} />
    </div>
  );
}

function Eventos() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelDateRangeCalendar
        label="Período do relatório"
        presets
        onChange={(v, meta) => log(`${v.startDate} → ${v.endDate} (${meta.source})`)}
        onPresetSelect={(p) => log(`preset: ${p.label}`)}
      />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "floating-label-date-range-calendar",
  title: "FloatingLabelDateRangeCalendar",
  category: "Inputs",
  description: "Seleção de período (início e fim) com calendário duplo, presets e rodapé Aplicar/Cancelar.",
  components: ["FloatingLabelDateRangeCalendar"],
  keywords: ["período", "intervalo", "date range", "datas", "presets"],
  sections: [
    {
      id: "nao-controlado",
      title: "Não controlado",
      props: ["label"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelDateRangeCalendar label="Período" />
        </div>
      ),
    },
    { id: "controlado", title: "Controlado", props: ["value", "onChange"], render: () => <Controlado /> },
    { id: "presets", title: "Presets e eventos", props: ["presets", "onPresetSelect", "onChange"], render: () => <Eventos /> },
    {
      id: "sem-rodape",
      title: "Sem rodapé (confirma ao completar)",
      props: ["showFooterActions={false}"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelDateRangeCalendar label="Férias" showFooterActions={false} />
        </div>
      ),
    },
    {
      id: "min-max",
      title: "Mínimo e máximo",
      props: ["minDate", "maxDate"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelDateRangeCalendar label="Reserva" minDate="2024-03-05" maxDate="2024-03-25" value={["2024-03-10", "2024-03-12"]} />
        </div>
      ),
    },
    {
      id: "desabilitadas",
      title: "Datas desabilitadas",
      props: ["disabledDates"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelDateRangeCalendar label="Dias úteis" disabledDates={{ dayOfWeek: [0, 6] }} />
        </div>
      ),
    },
    {
      id: "variantes",
      title: "Variante, meses e rótulos",
      props: ["variant", "numberOfMonths", "applyLabel", "cancelLabel"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label='variant="datetime"'>
            <FloatingLabelDateRangeCalendar label="Plantão" variant="datetime" />
          </DemoItem>
          <DemoItem label="numberOfMonths=1">
            <FloatingLabelDateRangeCalendar label="Um mês" numberOfMonths={1} applyLabel="Confirmar" cancelLabel="Voltar" />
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
          <FloatingLabelDateRangeCalendar label="Período" error="Selecione um período." />
          <FloatingLabelDateRangeCalendar label="Bloqueado" disabled value={["2024-01-01", "2024-01-31"]} />
        </DemoGrid>
      ),
    },
  ],
});
