import { useMemo, useState } from "react";
import { BookOpen, PartyPopper, Truck, Users } from "lucide-react";
import {
  StEventCalendar,
  type StEventCalendarLegend,
} from "@/components/st-event-calendar";
import { Button } from "@/components/ui/button";
import { DemoRow, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import {
  CALENDARIO_LEGENDAS,
  diaDoMes,
  eventosDoMes,
  eventosMultiDia,
} from "../_shared/data/kanban-calendario";

const formatMonth = (date: Date) =>
  date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
const formatDay = (date: Date) => date.toLocaleDateString("pt-BR");

const LEGENDAS_COM_ICONES: StEventCalendarLegend[] = [
  { id: "reuniao", label: "Reunião", color: "var(--color-chart-1)", icon: <Users /> },
  { id: "entrega", label: "Entrega", color: "var(--color-chart-2)", icon: <Truck /> },
  { id: "feriado", label: "Feriado", color: "var(--color-chart-4)", icon: <PartyPopper /> },
  { id: "treinamento", label: "Treinamento", color: "var(--color-chart-3)", icon: <BookOpen /> },
];

/** Eventos de três meses (anterior, atual e próximo). */
const EVENTOS_TRIMESTRE = [...eventosDoMes(-1), ...eventosDoMes(0), ...eventosDoMes(1)];

function LegendaDemo() {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const { log, view } = useDemoLog();
  const items = useMemo(
    () => EVENTOS_TRIMESTRE.filter((item) => !item.legendId || !hidden.has(item.legendId)),
    [hidden],
  );
  const legends = LEGENDAS_COM_ICONES.map((legend) => ({
    ...legend,
    label: hidden.has(legend.id) ? `${legend.label as string} (oculto)` : legend.label,
  }));
  return (
    <div className="flex flex-col gap-3">
      <StEventCalendar
        items={items}
        legends={legends}
        onLegendClick={(legend) => {
          const next = new Set(hidden);
          const wasHidden = next.delete(legend.id);
          if (!wasHidden) next.add(legend.id);
          setHidden(next);
          log(`onLegendClick: ${legend.id} ${wasHidden ? "visível" : "oculto"}`);
        }}
      />
      {view}
    </div>
  );
}

function MonthChangeDemo() {
  const [month, setMonth] = useState(() => new Date());
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StEventCalendar
        items={EVENTOS_TRIMESTRE}
        legends={CALENDARIO_LEGENDAS}
        month={month}
        onMonthChange={(next, info) => {
          setMonth(next);
          log(
            `onMonthChange (${info.source}): ${formatMonth(next)} — ${formatDay(info.range.start)} a ${formatDay(info.range.end)}`,
          );
        }}
      />
      <DemoValue label="month" value={formatMonth(month)} />
      {view}
    </div>
  );
}

function SelecaoDemo() {
  const [selected, setSelected] = useState<Date | null>(null);
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StEventCalendar
        items={eventosDoMes()}
        legends={CALENDARIO_LEGENDAS}
        selectedDate={selected}
        onDayClick={(day) => {
          setSelected(day.date);
          log(`onDayClick: ${formatDay(day.date)} com ${day.items.length} evento(s)`);
        }}
      />
      <DemoValue label="selectedDate" value={selected ? formatDay(selected) : "nenhum"} />
      {view}
    </div>
  );
}

function DataControladaDemo() {
  const [month, setMonth] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(() => diaDoMes(10));
  const goTo = (offset: number, day: number) => {
    const key = diaDoMes(day, offset);
    setSelected(key);
    setMonth(new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1));
  };
  return (
    <div className="flex flex-col gap-3">
      <DemoRow>
        <Button variant="outline" size="sm" onClick={() => goTo(0, 10)}>
          Dia 10 deste mês
        </Button>
        <Button variant="outline" size="sm" onClick={() => goTo(1, 18)}>
          Dia 18 do próximo mês
        </Button>
        <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
          Limpar seleção
        </Button>
      </DemoRow>
      <StEventCalendar
        items={EVENTOS_TRIMESTRE}
        legends={CALENDARIO_LEGENDAS}
        month={month}
        selectedDate={selected}
        onMonthChange={setMonth}
        onDayClick={(day) => setSelected(day.key)}
      />
      <DemoValue label="Estado" value={{ month: formatMonth(month), selectedDate: selected }} />
    </div>
  );
}

function ItemClickDemo() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StEventCalendar
        items={eventosDoMes()}
        legends={CALENDARIO_LEGENDAS}
        maxItemsPerDay={2}
        onItemClick={(item, day) => log(`onItemClick: "${item.title}" em ${formatDay(day.date)}`)}
        onMoreClick={(day) => log(`onMoreClick: ${day.items.length} eventos em ${formatDay(day.date)}`)}
      />
      {view}
    </div>
  );
}

function LoadingDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" size="sm" className="w-fit" onClick={() => setLoading((v) => !v)}>
        {loading ? "Mostrar eventos" : "Simular carregamento"}
      </Button>
      <StEventCalendar items={eventosDoMes()} legends={CALENDARIO_LEGENDAS} loading={loading} />
    </div>
  );
}

function MultiDiaDemo() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StEventCalendar
        items={eventosMultiDia()}
        legends={LEGENDAS_COM_ICONES}
        onItemClick={(item) => log(`onItemClick: "${item.title}"`)}
      />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-event-calendar",
  title: "StEventCalendar",
  category: "Dados",
  description:
    "Calendário mensal de eventos com grade navegável pelo teclado, legenda, seleção de dia, eventos de vários dias e popover \"+N\".",
  components: ["StEventCalendar"],
  keywords: ["calendário", "agenda", "eventos", "mês", "calendar", "grade"],
  sections: [
    {
      id: "muitos-eventos",
      title: "Mês com muitos eventos",
      description:
        "Até 3 eventos por dia; o resto fica no \"+N\". Na grade, use as setas, Home/End e Page Up/Page Down; Tab leva aos eventos do dia focado.",
      props: ["items", "legends", "maxItemsPerDay"],
      keywords: ["teclado", "setas", "+N", "popover"],
      render: () => <StEventCalendar items={EVENTOS_TRIMESTRE} legends={CALENDARIO_LEGENDAS} />,
    },
    {
      id: "legenda",
      title: "Legenda com ícones e filtro",
      description:
        "Cada categoria tem texto e ícone (não só cor). Clique na legenda para ocultar ou mostrar a categoria.",
      props: ["legends", "legend.icon", "onLegendClick"],
      keywords: ["categorias", "filtro", "cores"],
      render: () => <LegendaDemo />,
    },
    {
      id: "on-month-change",
      title: "Mês controlado (onMonthChange)",
      description: "O mês novo também é anunciado por uma região `aria-live`.",
      props: ["month", "onMonthChange"],
      keywords: ["navegação", "mês anterior", "próximo mês"],
      render: () => <MonthChangeDemo />,
    },
    {
      id: "multi-dia",
      title: "Eventos de vários dias",
      description: "Com `endDate`, o evento aparece em cada dia do intervalo, com cantos retos onde continua.",
      props: ["item.endDate", "onItemClick"],
      keywords: ["intervalo", "período", "férias"],
      render: () => <MultiDiaDemo />,
    },
    {
      id: "selecao-de-dia",
      title: "Seleção de dia",
      props: ["selectedDate", "onDayClick"],
      keywords: ["selecionar", "dia"],
      render: () => <SelecaoDemo />,
    },
    {
      id: "data-controlada",
      title: "Mês e dia controlados por fora",
      props: ["month", "selectedDate", "onMonthChange", "onDayClick"],
      keywords: ["controlado", "externo"],
      render: () => <DataControladaDemo />,
    },
    {
      id: "clique-em-itens",
      title: "Clique em eventos e no \"+N\"",
      props: ["onItemClick", "onMoreClick", "maxItemsPerDay={2}"],
      keywords: ["evento", "clique"],
      render: () => <ItemClickDemo />,
    },
    {
      id: "limites",
      title: "Mês mínimo e máximo",
      description: "A navegação fica entre o mês anterior e o próximo.",
      props: ["minDate", "maxDate"],
      keywords: ["min", "max", "intervalo"],
      render: () => (
        <StEventCalendar
          items={EVENTOS_TRIMESTRE}
          legends={CALENDARIO_LEGENDAS}
          minDate={diaDoMes(1, -1)}
          maxDate={diaDoMes(1, 1)}
        />
      ),
    },
    {
      id: "semana-domingo",
      title: "Semana começando no domingo",
      props: ["weekStartsOn={0}", "defaultSelectedDate"],
      keywords: ["domingo", "início da semana"],
      render: () => (
        <StEventCalendar
          items={eventosDoMes()}
          legends={CALENDARIO_LEGENDAS}
          weekStartsOn={0}
          defaultSelectedDate={diaDoMes(15)}
        />
      ),
    },
    {
      id: "render-item",
      title: "Item personalizado",
      props: ["renderItem"],
      keywords: ["custom", "personalizar"],
      render: () => (
        <StEventCalendar
          items={eventosDoMes()}
          legends={CALENDARIO_LEGENDAS}
          renderItem={(item) => (
            <>
              <span aria-hidden>• </span>
              {item.title}
            </>
          )}
        />
      ),
    },
    {
      id: "vazio",
      title: "Mês sem eventos",
      props: ["emptyContent"],
      keywords: ["empty", "sem eventos"],
      render: () => <StEventCalendar items={[]} emptyContent="Nenhum evento neste mês." />,
    },
    {
      id: "loading",
      title: "Carregando",
      description: "Esqueletos no lugar dos eventos e `aria-busy` na grade; a navegação continua ativa.",
      props: ["loading"],
      keywords: ["skeleton", "carregamento"],
      render: () => <LoadingDemo />,
    },
  ],
});
