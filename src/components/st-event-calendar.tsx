import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MonthYearPicker } from "@/components/inputs/month-year-picker";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";
import {
  addDays,
  addMonths,
  buildMonthGrid,
  chunkMonthWeeks,
  endOfMonth,
  groupItemsByDay,
  itemDayRange,
  monthIndexOf,
  parseCalendarDate,
  startOfMonth,
  toDayKey,
} from "@/utils/eventCalendarMonth";
import { findPortalContainer } from "@/utils/portalContainer";

/** `Date` ou texto: "YYYY-MM-DD", "YYYY-MM", ISO com hora ou "DD/MM/YYYY". */
type StEventCalendarDateInput = Date | string;

interface StEventCalendarLegend {
  id: string;
  label: ReactNode;
  /** Qualquer cor CSS, incluindo `var(--...)`. */
  color: string;
  /** Cor do texto dos itens desta legenda. Padrão = branco. */
  textColor?: string;
  /**
   * Ícone exibido na legenda e antes do título dos itens desta legenda.
   * Ajuda a não depender só da cor para distinguir as categorias.
   */
  icon?: ReactNode;
}

interface StEventCalendarItem {
  id: string | number;
  /** Dia do item. Texto "YYYY-MM-DD" é lido como data local. */
  date: StEventCalendarDateInput;
  /**
   * Último dia de um item de vários dias (inclusive). O item aparece em cada
   * dia do intervalo. Sem valor, ou antes de `date`, o item ocupa um dia só.
   */
  endDate?: StEventCalendarDateInput;
  title: string;
  /** `id` da legenda que dá a cor do item. */
  legendId?: string;
  /** Tem prioridade sobre a cor da legenda. */
  color?: string;
  /** Tem prioridade sobre o `textColor` da legenda. */
  textColor?: string;
}

interface StEventCalendarDay<
  TItem extends StEventCalendarItem = StEventCalendarItem,
> {
  /** Meia-noite local do dia. */
  date: Date;
  /** "YYYY-MM-DD". */
  key: string;
  /** Todos os itens do dia, incluindo os escondidos no "+N". */
  items: TItem[];
  isToday: boolean;
  isSelected: boolean;
}

interface StEventCalendarMonthChangeInfo {
  source: "prev" | "next" | "today" | "picker";
  /** Primeiro e último dia do mês novo. */
  range: { start: Date; end: Date };
}

interface StEventCalendarProps<
  TItem extends StEventCalendarItem = StEventCalendarItem,
> {
  items: TItem[];
  /** Legendas do cabeçalho. Também dão a cor dos itens com `legendId`. */
  legends?: StEventCalendarLegend[];

  /** Mês exibido (controlado). Use com `onMonthChange`. */
  month?: StEventCalendarDateInput;
  /** Mês inicial (não controlado). Padrão = mês atual. */
  defaultMonth?: StEventCalendarDateInput;
  /** Primeiro mês permitido na navegação. */
  minDate?: StEventCalendarDateInput;
  /** Último mês permitido na navegação. */
  maxDate?: StEventCalendarDateInput;

  /** Dia selecionado (controlado). Atualize o valor dentro do `onDayClick`. */
  selectedDate?: StEventCalendarDateInput | null;
  /** Dia selecionado inicial (não controlado). */
  defaultSelectedDate?: StEventCalendarDateInput | null;

  /** Itens visíveis por dia antes do "+N". Padrão = 3. */
  maxItemsPerDay?: number;
  /** Primeiro dia da semana: 0 = domingo, 1 = segunda-feira. Padrão = 1. */
  weekStartsOn?: 0 | 1;
  /** Mostra esqueletos no lugar dos itens. A navegação continua ativa. */
  loading?: boolean;
  /** Mensagem abaixo da grade quando o mês exibido não tem nenhum item. */
  emptyContent?: ReactNode;
  className?: string;
  /** Conteúdo de dentro do item. Padrão = `item.title`. */
  renderItem?: (item: TItem, day: StEventCalendarDay<TItem>) => ReactNode;

  onMonthChange?: (
    month: Date,
    info: StEventCalendarMonthChangeInfo,
  ) => void;
  /** O clique no dia também seleciona o dia. */
  onDayClick?: (
    day: StEventCalendarDay<TItem>,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Sem este callback, o item não é clicável. */
  onItemClick?: (
    item: TItem,
    day: StEventCalendarDay<TItem>,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Chamado quando o "+N" abre o popover com todos os itens do dia. */
  onMoreClick?: (
    day: StEventCalendarDay<TItem>,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Sem este callback, a legenda não é clicável. */
  onLegendClick?: (
    legend: StEventCalendarLegend,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
}

const MONTH_TITLE_FORMAT = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});
const WEEKDAY_FORMAT = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
const WEEKDAY_LONG_FORMAT = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
});
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
});
const FULL_DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

// 07/01/2024 é um domingo: base para os nomes dos dias da semana.
const weekdayLabel = (weekday: number) =>
  WEEKDAY_FORMAT.format(new Date(2024, 0, 7 + weekday)).replace(".", "");
const weekdayLongLabel = (weekday: number) =>
  WEEKDAY_LONG_FORMAT.format(new Date(2024, 0, 7 + weekday));

const eventsLabel = (count: number) =>
  count === 0 ? "nenhum evento" : count === 1 ? "1 evento" : `${count} eventos`;

/** Mesmo dia em outro mês; o dia é limitado ao último dia do mês novo. */
function shiftMonthKeepingDay(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = endOfMonth(target).getDate();
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), lastDay),
  );
}

const GRID_INSTRUCTIONS =
  "Use as setas para mudar de dia, Home e End para o início e o fim da semana, Page Up e Page Down para mudar de mês. Pressione Enter para selecionar o dia e Tab para acessar os eventos dele.";

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

function StEventCalendar<
  TItem extends StEventCalendarItem = StEventCalendarItem,
>({
  items,
  legends,
  month,
  defaultMonth,
  minDate,
  maxDate,
  selectedDate,
  defaultSelectedDate,
  maxItemsPerDay = 3,
  weekStartsOn = 1,
  loading = false,
  emptyContent,
  className,
  renderItem,
  onMonthChange,
  onDayClick,
  onItemClick,
  onMoreClick,
  onLegendClick,
}: StEventCalendarProps<TItem>) {
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLElement>();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [moreOpenKey, setMoreOpenKey] = useState<string | null>(null);
  // Dia com o foco da grade (tabindex móvel). Pode estar fora do mês exibido
  // por um render, enquanto um mês controlado ainda não foi atualizado.
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const pendingFocusRef = useRef(false);

  // Estado em vez de `new Date()` no render (render puro). O botão "Hoje"
  // atualiza o valor, para o caso de a página ficar aberta até o dia seguinte.
  const [today, setToday] = useState(() => new Date());
  const todayKey = toDayKey(today);

  const isMonthControlled = month !== undefined;
  const [internalMonth, setInternalMonth] = useState(() =>
    startOfMonth(parseCalendarDate(defaultMonth) ?? new Date()),
  );
  const viewMonth = isMonthControlled
    ? startOfMonth(parseCalendarDate(month) ?? today)
    : internalMonth;
  const viewYear = viewMonth.getFullYear();
  const viewMonthNumber = viewMonth.getMonth();
  const viewIndex = monthIndexOf(viewMonth);

  const isSelectionControlled = selectedDate !== undefined;
  const [internalSelectedKey, setInternalSelectedKey] = useState(() => {
    const date = parseCalendarDate(defaultSelectedDate);
    return date ? toDayKey(date) : null;
  });
  const controlledSelected = parseCalendarDate(selectedDate);
  const selectedKey = isSelectionControlled
    ? controlledSelected && toDayKey(controlledSelected)
    : internalSelectedKey;

  const parsedMin = parseCalendarDate(minDate);
  const parsedMax = parseCalendarDate(maxDate);
  const minIndex = parsedMin ? monthIndexOf(parsedMin) : null;
  const maxIndex = parsedMax ? monthIndexOf(parsedMax) : null;
  const isMonthAllowed = (index: number) =>
    (minIndex === null || index >= minIndex) &&
    (maxIndex === null || index <= maxIndex);

  const itemsByDay = useMemo(() => groupItemsByDay(items), [items]);
  const legendById = useMemo(
    () => new Map((legends ?? []).map((legend) => [legend.id, legend])),
    [legends],
  );
  // Ids DOM das legendas: o `id` da legenda pode ter espaços ou acentos.
  const legendDomIdById = useMemo(
    () =>
      new Map(
        (legends ?? []).map((legend, index) => [
          legend.id,
          `${baseId}-legend-${index}`,
        ]),
      ),
    [legends, baseId],
  );
  const grid = useMemo(
    () => buildMonthGrid(viewYear, viewMonthNumber, weekStartsOn),
    [viewYear, viewMonthNumber, weekStartsOn],
  );
  const days = useMemo(
    () =>
      grid.days.map((date): StEventCalendarDay<TItem> => {
        const key = toDayKey(date);
        return {
          date,
          key,
          items: itemsByDay.get(key) ?? [],
          isToday: key === todayKey,
          isSelected: key === selectedKey,
        };
      }),
    [grid, itemsByDay, todayKey, selectedKey],
  );
  const dayByKey = useMemo(
    () => new Map(days.map((day) => [day.key, day])),
    [days],
  );
  const weeks = useMemo(() => chunkMonthWeeks(grid), [grid]);
  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const weekday = (weekStartsOn + index) % 7;
        return {
          short: weekdayLabel(weekday),
          long: weekdayLongLabel(weekday),
        };
      }),
    [weekStartsOn],
  );
  const monthHasItems = days.some((day) => day.items.length > 0);

  // Só um dia da grade fica na ordem do Tab: o que tem o foco, o selecionado,
  // hoje ou o dia 1, nesta ordem.
  const activeKey =
    focusedKey && dayByKey.has(focusedKey)
      ? focusedKey
      : selectedKey && dayByKey.has(selectedKey)
        ? selectedKey
        : dayByKey.has(todayKey)
          ? todayKey
          : (days[0]?.key ?? null);

  useEffect(() => {
    if (!pendingFocusRef.current || !activeKey) return;
    pendingFocusRef.current = false;
    rootRef.current
      ?.querySelector<HTMLButtonElement>(
        `[data-day="${activeKey}"] [data-slot="event-calendar-day-button"]`,
      )
      ?.focus();
  });

  const title = capitalize(MONTH_TITLE_FORMAT.format(viewMonth));
  const titleId = `${baseId}-title`;
  const instructionsId = `${baseId}-instructions`;

  const resolvePortalContainer = () =>
    setPortalContainer(findPortalContainer(rootRef.current));

  /** Retorna `false` quando o mês está fora de `minDate`/`maxDate`. */
  const changeMonth = (
    next: Date,
    source: StEventCalendarMonthChangeInfo["source"],
  ): boolean => {
    const target = startOfMonth(next);
    const targetIndex = monthIndexOf(target);
    if (!isMonthAllowed(targetIndex)) return false;
    if (targetIndex === viewIndex) return true;
    setMoreOpenKey(null);
    if (!isMonthControlled) setInternalMonth(target);
    onMonthChange?.(target, {
      source,
      range: { start: target, end: endOfMonth(target) },
    });
    return true;
  };

  const focusDay = (target: Date) => {
    const targetIndex = monthIndexOf(target);
    if (targetIndex !== viewIndex) {
      const allowed = changeMonth(
        target,
        targetIndex < viewIndex ? "prev" : "next",
      );
      if (!allowed) return;
    }
    setFocusedKey(toDayKey(target));
    pendingFocusRef.current = true;
  };

  const handleDayKeyDown = (
    day: StEventCalendarDay<TItem>,
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const date = day.date;
    const offsetInWeek = (date.getDay() - weekStartsOn + 7) % 7;
    let target: Date;
    switch (event.key) {
      case "ArrowLeft":
        target = addDays(date, -1);
        break;
      case "ArrowRight":
        target = addDays(date, 1);
        break;
      case "ArrowUp":
        target = addDays(date, -7);
        break;
      case "ArrowDown":
        target = addDays(date, 7);
        break;
      case "Home":
        target = addDays(date, -offsetInWeek);
        break;
      case "End":
        target = addDays(date, 6 - offsetInWeek);
        break;
      case "PageUp":
        target = shiftMonthKeepingDay(date, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        target = shiftMonthKeepingDay(date, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    focusDay(target);
  };

  const handleDayClick = (
    day: StEventCalendarDay<TItem>,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    setFocusedKey(day.key);
    if (!isSelectionControlled) setInternalSelectedKey(day.key);
    onDayClick?.(day, event);
  };

  /** Texto do dia ou do intervalo do item, para o nome acessível. */
  const itemDateLabel = (item: TItem, day: StEventCalendarDay<TItem>) => {
    const range = itemDayRange(item);
    if (!range || range.start.getTime() === range.end.getTime()) {
      return FULL_DATE_FORMAT.format(day.date);
    }
    return `de ${SHORT_DATE_FORMAT.format(range.start)} a ${FULL_DATE_FORMAT.format(range.end).replace(/^[^,]*, /, "")}`;
  };

  const renderChip = (
    item: TItem,
    day: StEventCalendarDay<TItem>,
    insidePopover: boolean,
  ) => {
    const legend = item.legendId ? legendById.get(item.legendId) : undefined;
    const legendDomId =
      legend && legends?.length ? legendDomIdById.get(legend.id) : undefined;
    const background = item.color ?? legend?.color;
    const textColor =
      item.textColor ?? legend?.textColor ?? (background ? "#fff" : undefined);
    const style: CSSProperties | undefined =
      background || textColor
        ? { backgroundColor: background, color: textColor }
        : undefined;

    // Item de vários dias: cantos retos nos lados que continuam.
    const range = itemDayRange(item);
    const isMultiDay =
      !!range && range.start.getTime() !== range.end.getTime();
    const continuesBefore =
      isMultiDay && !insidePopover && range.start.getTime() < day.date.getTime();
    const continuesAfter =
      isMultiDay && !insidePopover && range.end.getTime() > day.date.getTime();

    const chipClassName = cn(
      "block w-full min-w-0 shrink-0 truncate rounded-sm px-1.5 text-left text-[11px] leading-[18px] font-medium",
      !background && "bg-primary text-primary-foreground",
      continuesBefore && "rounded-l-none",
      continuesAfter && "rounded-r-none",
    );
    const label = renderItem ? renderItem(item, day) : item.title;
    const content = legend?.icon ? (
      <span className="flex min-w-0 items-center gap-1 [&_svg]:size-3 [&_svg]:shrink-0">
        <span aria-hidden="true" className="contents">
          {legend.icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
    ) : (
      label
    );
    const tooltip =
      typeof legend?.label === "string"
        ? `${item.title} — ${legend.label}`
        : item.title;

    if (!onItemClick) {
      // Sem `relative z-10`: o clique passa para o botão do dia, que cobre a célula.
      return (
        <div
          key={item.id}
          data-slot="event-calendar-item"
          data-multi-day={isMultiDay ? "" : undefined}
          title={tooltip}
          className={chipClassName}
          style={style}
        >
          {content}
          {legend ? <span className="sr-only">, {legend.label}</span> : null}
        </div>
      );
    }

    // Só os itens do dia com o foco entram na ordem do Tab (fora do popover).
    const inTabOrder = insidePopover || day.key === activeKey;
    return (
      <button
        key={item.id}
        type="button"
        data-slot="event-calendar-item"
        data-multi-day={isMultiDay ? "" : undefined}
        title={tooltip}
        aria-label={`${item.title}, ${itemDateLabel(item, day)}`}
        aria-describedby={legendDomId}
        tabIndex={inTabOrder ? undefined : -1}
        className={cn(
          chipClassName,
          "relative z-10 cursor-pointer transition hover:brightness-110 motion-reduce:transition-none",
          FOCUS_RING,
        )}
        style={style}
        onClick={(event) => {
          if (insidePopover) setMoreOpenKey(null);
          onItemClick(item, day, event);
        }}
      >
        {content}
      </button>
    );
  };

  const renderDay = (day: StEventCalendarDay<TItem>) => {
    const dayNumber = day.date.getDate();
    const dateLabel = FULL_DATE_FORMAT.format(day.date);
    const visibleItems = day.items.slice(0, Math.max(0, maxItemsPerDay));
    const hiddenCount = day.items.length - visibleItems.length;
    const isActive = day.key === activeKey;
    const summaryId = `${baseId}-day-${day.key}-summary`;
    const hasSummary = !loading && day.items.length > 0;

    return (
      <div
        key={day.key}
        role="gridcell"
        aria-selected={day.isSelected}
        data-slot="event-calendar-day"
        data-day={day.key}
        data-today={day.isToday ? "" : undefined}
        data-selected={day.isSelected ? "" : undefined}
        className={cn(
          "relative flex min-h-24 min-w-0 flex-col gap-0.5 rounded-md border p-1 transition-colors motion-reduce:transition-none",
          day.isToday && "border-primary",
          day.isSelected
            ? "bg-primary/5 ring-2 ring-primary/60 ring-inset"
            : "has-[[data-slot=event-calendar-day-button]:hover]:bg-muted/50",
        )}
      >
        {/* O `after` estende a área de clique do botão para a célula toda. */}
        <button
          type="button"
          data-slot="event-calendar-day-button"
          aria-label={`${dateLabel}${day.isToday ? " (hoje)" : ""}, ${
            loading ? "carregando eventos" : eventsLabel(day.items.length)
          }`}
          aria-describedby={hasSummary ? summaryId : undefined}
          aria-current={day.isToday ? "date" : undefined}
          tabIndex={isActive ? 0 : -1}
          className={cn(
            "min-w-5 w-fit cursor-pointer rounded-sm px-1 text-xs leading-5 font-semibold outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring",
            // Hoje também se distingue pela forma (selo cheio), não só pela cor.
            day.isToday && "rounded-full bg-primary text-primary-foreground",
          )}
          onClick={(event) => handleDayClick(day, event)}
          onKeyDown={(event) => handleDayKeyDown(day, event)}
        >
          {dayNumber}
        </button>
        {hasSummary ? (
          <span id={summaryId} hidden>
            {day.items
              .map((item) => {
                const legend = item.legendId
                  ? legendById.get(item.legendId)
                  : undefined;
                return typeof legend?.label === "string"
                  ? `${item.title} (${legend.label})`
                  : item.title;
              })
              .join("; ")}
          </span>
        ) : null}

        {loading
          ? Array.from({ length: (dayNumber * 7) % 3 }, (_, index) => (
              <Skeleton
                key={index}
                aria-hidden="true"
                className="h-4.5 w-full rounded-sm"
              />
            ))
          : visibleItems.map((item) => renderChip(item, day, false))}

        {!loading && hiddenCount > 0 ? (
          <Popover
            open={moreOpenKey === day.key}
            onOpenChange={(open) => setMoreOpenKey(open ? day.key : null)}
          >
            <PopoverTrigger
              render={
                <button
                  type="button"
                  data-slot="event-calendar-more"
                  aria-label={`Mostrar todos os ${eventsLabel(day.items.length)} de ${dateLabel}`}
                  tabIndex={isActive ? undefined : -1}
                  className={cn(
                    "relative z-10 w-fit cursor-pointer rounded-sm px-1 text-[11px] leading-4 text-muted-foreground hover:text-foreground",
                    FOCUS_RING,
                  )}
                  onClick={(event) => {
                    if (moreOpenKey === day.key) return;
                    resolvePortalContainer();
                    onMoreClick?.(day, event);
                  }}
                />
              }
            >
              +{hiddenCount}
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-64"
              container={portalContainer}
            >
              <PopoverHeader>
                <PopoverTitle className="first-letter:uppercase">
                  {dateLabel}
                </PopoverTitle>
              </PopoverHeader>
              <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
                {day.items.map((item) => renderChip(item, day, true))}
              </div>
            </PopoverContent>
          </Popover>
        ) : null}
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      data-slot="event-calendar"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Mês anterior"
            disabled={!isMonthAllowed(viewIndex - 1)}
            onClick={() => changeMonth(addMonths(viewMonth, -1), "prev")}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>

          <Popover
            open={pickerOpen}
            onOpenChange={(open) => {
              if (open) resolvePortalContainer();
              setPickerOpen(open);
            }}
          >
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`${title}. Selecionar outro mês`}
                  className="min-w-40 px-2 text-base font-semibold"
                />
              }
            >
              <span id={titleId}>{title}</span>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-auto overflow-hidden p-0"
              container={portalContainer}
            >
              <MonthYearPicker
                initial={viewMonth}
                minDate={parsedMin}
                maxDate={parsedMax}
                onPick={(date) => {
                  setPickerOpen(false);
                  changeMonth(date, "picker");
                }}
                onCancel={() => setPickerOpen(false)}
              />
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Próximo mês"
            disabled={!isMonthAllowed(viewIndex + 1)}
            onClick={() => changeMonth(addMonths(viewMonth, 1), "next")}
          >
            <ChevronRight aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-1"
            aria-label="Ir para o mês atual"
            disabled={!isMonthAllowed(monthIndexOf(today))}
            onClick={() => {
              const now = new Date();
              setToday(now);
              changeMonth(now, "today");
            }}
          >
            Hoje
          </Button>
        </div>

        {legends && legends.length > 0 ? (
          <ul
            data-slot="event-calendar-legends"
            aria-label="Legenda"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
          >
            {legends.map((legend) => {
              const content = (
                <>
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: legend.color }}
                  />
                  {legend.icon ? (
                    <span
                      aria-hidden="true"
                      className="inline-flex [&_svg]:size-3.5"
                    >
                      {legend.icon}
                    </span>
                  ) : null}
                  <span id={legendDomIdById.get(legend.id)}>{legend.label}</span>
                </>
              );
              return (
                <li key={legend.id}>
                  {onLegendClick ? (
                    <button
                      type="button"
                      data-slot="event-calendar-legend"
                      className={cn(
                        "inline-flex min-h-6 cursor-pointer items-center gap-1.5 rounded-sm hover:text-foreground",
                        FOCUS_RING,
                      )}
                      onClick={(event) => onLegendClick(legend, event)}
                    >
                      {content}
                    </button>
                  ) : (
                    <span
                      data-slot="event-calendar-legend"
                      className="inline-flex items-center gap-1.5"
                    >
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {/* Anuncia o mês novo para leitores de tela. */}
      <div
        data-slot="event-calendar-live"
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      >
        {title}
        {loading ? ", carregando eventos" : ""}
      </div>
      <span id={instructionsId} hidden>
        {GRID_INSTRUCTIONS}
      </span>

      <div
        role="grid"
        data-slot="event-calendar-grid"
        aria-labelledby={titleId}
        aria-describedby={instructionsId}
        aria-busy={loading || undefined}
        className="flex flex-col gap-1"
      >
        <div role="row" className="grid grid-cols-7 gap-1">
          {weekdays.map((weekday) => (
            <div
              key={weekday.long}
              role="columnheader"
              className="truncate px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
            >
              <span aria-hidden="true">{weekday.short}</span>
              <span className="sr-only">{weekday.long}</span>
            </div>
          ))}
        </div>

        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} role="row" className="grid grid-cols-7 gap-1">
            {week.map((date, index) => {
              const day = date ? dayByKey.get(toDayKey(date)) : undefined;
              return day ? (
                renderDay(day)
              ) : (
                <div
                  key={`blank-${index}`}
                  role="gridcell"
                  data-slot="event-calendar-blank"
                />
              );
            })}
          </div>
        ))}
      </div>

      {!loading && !monthHasItems && emptyContent != null ? (
        <div
          data-slot="event-calendar-empty"
          role="status"
          className="rounded-md border border-dashed p-3 text-center text-sm text-muted-foreground"
        >
          {emptyContent}
        </div>
      ) : null}
    </div>
  );
}

export { StEventCalendar };
export type {
  StEventCalendarDateInput,
  StEventCalendarDay,
  StEventCalendarItem,
  StEventCalendarLegend,
  StEventCalendarMonthChangeInfo,
  StEventCalendarProps,
};
