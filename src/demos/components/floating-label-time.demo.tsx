import { useState } from "react";
import { FloatingLabelTimePicker } from "@/components/inputs/floating-label-time";
import { FloatingLabelDateTimePicker } from "@/components/inputs/floating-label-datetime";
import { FloatingLabelQuadrimestre } from "@/components/inputs/floating-label-quadrimestre";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function HoraControlada() {
  const [v, setV] = useState("09:30");
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FloatingLabelTimePicker label="Horário" value={v} onChange={setV} />
      <DemoValue label="value" value={v} />
    </div>
  );
}

function HoraEventos() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FloatingLabelTimePicker
        label="Início"
        showSeconds
        onChange={(v) => log(`onChange: "${v}"`)}
        onTimeChange={(t) => log(`onTimeChange: ${JSON.stringify(t)}`)}
      />
      {view}
    </div>
  );
}

function DataHoraControlada() {
  const [v, setV] = useState("15/03/2024 14:30");
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FloatingLabelDateTimePicker label="Agendamento" value={v} onChange={setV} />
      <DemoValue label="value" value={v} />
    </div>
  );
}

function QuadControlado() {
  const [v, setV] = useState("2024-2");
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <FloatingLabelQuadrimestre label="Quadrimestre" value={v} onChange={setV} />
      <DemoValue label="value" value={v} />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-time",
  title: "Hora, data e hora e quadrimestre",
  category: "Inputs",
  description: "FloatingLabelTimePicker (carrossel/relógio), FloatingLabelDateTimePicker e FloatingLabelQuadrimestre.",
  components: ["FloatingLabelTimePicker", "FloatingLabelDateTimePicker", "FloatingLabelQuadrimestre"],
  keywords: ["hora", "horário", "time picker", "relógio", "datetime", "data e hora", "quadrimestre"],
  sections: [
    {
      id: "hora-nao-controlada",
      title: "Hora não controlada",
      props: ["label"],
      render: () => (
        <div className="max-w-xs">
          <FloatingLabelTimePicker label="Horário" />
        </div>
      ),
    },
    { id: "hora-controlada", title: "Hora controlada", props: ["value", "onChange"], render: () => <HoraControlada /> },
    { id: "hora-eventos", title: "Hora com segundos e eventos", props: ["showSeconds", "onTimeChange"], render: () => <HoraEventos /> },
    {
      id: "hora-variantes",
      title: "Variantes do seletor",
      props: ['variant="wheel"', 'variant="clock"', 'variant="both"'],
      render: () => (
        <DemoGrid cols={3}>
          <DemoItem label="wheel">
            <FloatingLabelTimePicker label="Carrossel" variant="wheel" />
          </DemoItem>
          <DemoItem label="clock">
            <FloatingLabelTimePicker label="Relógio" variant="clock" />
          </DemoItem>
          <DemoItem label="both">
            <FloatingLabelTimePicker label="Ambos" variant="both" />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "hora-limites",
      title: "Passo, mínimo e máximo",
      description: "Expediente das 08:00 às 18:00, minutos de 15 em 15.",
      props: ["minuteStep", "minTime", "maxTime", "requireConfirm"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelTimePicker label="Expediente" minuteStep={15} minTime="08:00" maxTime="18:00" />
          <FloatingLabelTimePicker label="Com confirmação" requireConfirm showNowButton showClearButton />
        </DemoGrid>
      ),
    },
    {
      id: "hora-erro",
      title: "Hora: erro e desabilitado",
      props: ["error", "disabled"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelTimePicker label="Horário" error="Informe o horário." />
          <FloatingLabelTimePicker label="Bloqueado" value="12:00" disabled />
        </DemoGrid>
      ),
    },
    { id: "datetime-controlado", title: "Data e hora controlada", props: ["value", "onChange"], render: () => <DataHoraControlada /> },
    {
      id: "datetime-opcoes",
      title: "Data e hora: limites, bloqueios e erro",
      props: ["minDate", "maxDate", "disabledDates", "showNowButton", "showClearButton", "error"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelDateTimePicker label="Entre 5 e 25/03" minDate="05/03/2024 00:00" maxDate="25/03/2024 23:59" />
          <FloatingLabelDateTimePicker label="Sem fins de semana" disabledDates={{ dayOfWeek: [0, 6] }} showNowButton showClearButton />
          <FloatingLabelDateTimePicker label="Com erro" error="Data e hora obrigatórias." />
        </DemoGrid>
      ),
    },
    { id: "quadrimestre-controlado", title: "Quadrimestre controlado", props: ["value", "onChange"], render: () => <QuadControlado /> },
    {
      id: "quadrimestre-opcoes",
      title: "Quadrimestre: padrão, limites e erro",
      props: ["defaultQuadrimestre", "minDate", "maxDate", "error"],
      render: () => (
        <DemoGrid cols={3}>
          <FloatingLabelQuadrimestre label="Não controlado" defaultQuadrimestre={{ ano: 2024, quadrimestre: 1 }} />
          <FloatingLabelQuadrimestre label="Só 2024" minDate={new Date(2024, 0, 1)} maxDate={new Date(2024, 11, 31)} />
          <FloatingLabelQuadrimestre label="Com erro" error="Escolha um quadrimestre." />
        </DemoGrid>
      ),
    },
  ],
});
