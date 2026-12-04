import { useState } from "react";
import { FloatingLabelCalendar } from "@/components/inputs/floating-label-calendar";
import { Calendar as StCalendar } from "@/components/ui/calendar";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function Controlado() {
  const [valor, setValor] = useState("15/03/2024");
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FloatingLabelCalendar label="Data da consulta" value={valor} onChange={setValor} />
      <DemoValue label="value (dd/MM/yyyy)" value={valor} />
    </div>
  );
}

function Eventos() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FloatingLabelCalendar
        label="Vencimento"
        onChange={(v) => log(`onChange: "${v}"`)}
        onDateChange={(d) => log(`onDateChange: ${d ? d.toLocaleDateString("pt-BR") : "null"}`)}
      />
      {view}
    </div>
  );
}

function CalendarioSelecao() {
  const [dia, setDia] = useState<Date | undefined>(new Date(2024, 2, 15));
  return (
    <div className="flex flex-col gap-3">
      <StCalendar mode="single" selected={dia} onSelect={setDia} defaultMonth={dia} />
      <DemoValue label="selected" value={dia} />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-calendar",
  title: "FloatingLabelCalendar",
  category: "Inputs",
  description: "Campo de data (dd/MM/yyyy) com label flutuante, máscara, validação e calendário em popover.",
  components: ["FloatingLabelCalendar", "StCalendar"],
  keywords: ["data", "date picker", "calendário", "datepicker", "calendar"],
  sections: [
    {
      id: "nao-controlado",
      title: "Não controlado",
      props: ["label"],
      render: () => (
        <div className="max-w-xs">
          <FloatingLabelCalendar label="Data de nascimento" />
        </div>
      ),
    },
    { id: "controlado", title: "Controlado", props: ["value", "onChange"], render: () => <Controlado /> },
    { id: "eventos", title: "Eventos", props: ["onChange", "onDateChange"], render: () => <Eventos /> },
    {
      id: "min-max",
      title: "Mínimo e máximo",
      description: "Datas fora do intervalo ficam desabilitadas e são inválidas ao digitar.",
      props: ["minDate", "maxDate"],
      render: () => (
        <div className="max-w-xs">
          <FloatingLabelCalendar
            label="Entrega (março de 2024)"
            value="10/03/2024"
            minDate="2024-03-05"
            maxDate="2024-03-25"
          />
        </div>
      ),
    },
    {
      id: "desabilitadas",
      title: "Datas desabilitadas",
      description: "Bloqueia fins de semana e um feriado específico.",
      props: ["disabledDates"],
      render: () => (
        <div className="max-w-xs">
          <FloatingLabelCalendar
            label="Dia útil"
            disabledDates={[{ dayOfWeek: [0, 6] }, new Date(2024, 11, 25)]}
          />
        </div>
      ),
    },
    {
      id: "erro",
      title: "Erro",
      props: ["error"],
      render: () => (
        <div className="max-w-xs">
          <FloatingLabelCalendar label="Data de admissão" error="Informe a data de admissão." />
        </div>
      ),
    },
    {
      id: "estados",
      title: "Estados e opções",
      props: ["disabled", "alwaysFloatingLabel", "format", "calendarProps"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="disabled">
            <FloatingLabelCalendar label="Bloqueado" value="01/01/2024" disabled />
          </DemoItem>
          <DemoItem label="alwaysFloatingLabel">
            <FloatingLabelCalendar label="Sempre flutuante" alwaysFloatingLabel />
          </DemoItem>
          <DemoItem label="calendarProps: semanas numeradas">
            <FloatingLabelCalendar label="Com semanas" calendarProps={{ showWeekNumber: true }} />
          </DemoItem>
          <DemoItem label="validateInput=false">
            <FloatingLabelCalendar label="Sem validação" validateInput={false} />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "st-calendar",
      title: "StCalendar (grade avulsa)",
      description: "Calendário base em pt-BR, navegável por setas, PageUp/PageDown, Home/End.",
      props: ["mode", "selected", "onSelect", "disabled"],
      render: () => <CalendarioSelecao />,
    },
  ],
});
