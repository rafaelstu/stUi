import {
  useEffect,
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";
import { clampMonthToRange } from "@/utils/clampMonth";
import {
  monthNames,
  usePeriodGridNavigation,
} from "./date-picker-utils";

// Interno: seletor de um único mês, usado pelo FloatingLabelCalendar
// (format="MMYYYY") e pelo StEventCalendar. Não entra no barrel.

interface MonthYearPickerProps {
  onPick: (date: Date) => void;
  onCancel: () => void;
  initial?: Date;
  minDate?: Date | null;
  maxDate?: Date | null;
  /** Nome acessível do seletor. @default "Selecionar mês" */
  "aria-label"?: string;
  /** Move o foco para o mês selecionado ao montar. @default true */
  autoFocus?: boolean;
  className?: string;
}

const MESES_LONGOS = monthNames("long");
const COLUNAS = 3;

function validIndex(date: Date | null | undefined): number | null {
  return date && !Number.isNaN(date.getTime())
    ? date.getFullYear() * 12 + date.getMonth()
    : null;
}

/**
 * Grade de meses de um ano. Segue o padrão de grade do WAI-ARIA APG:
 * um único item tabulável, setas movem o foco, PageUp/PageDown trocam o ano,
 * Home/End vão ao início/fim da linha, Enter/Espaço escolhem e Escape cancela.
 */
const MonthYearPicker = ({
  onPick,
  onCancel,
  initial,
  minDate = null,
  maxDate = null,
  "aria-label": ariaLabel = "Selecionar mês",
  autoFocus = true,
  className,
}: MonthYearPickerProps): ReactNode => {
  const baseId = useId();
  const yearLabelId = `${baseId}-ano`;

  const minMonthIndex = validIndex(minDate);
  const maxMonthIndex = validIndex(maxDate);

  // Sem valor selecionado, abre no mês atual limitado a min/max.
  const [initialDate] = useState(
    () =>
      (initial && !Number.isNaN(initial.getTime()) ? initial : null) ??
      clampMonthToRange(new Date(), minDate, maxDate),
  );
  const selectedIndex = initial ? validIndex(initial) : null;
  const [focusIndex, setFocusIndex] = useState(
    () => initialDate.getFullYear() * 12 + initialDate.getMonth(),
  );
  const viewYear = Math.floor(focusIndex / 12);
  const [todayIndex] = useState(() => validIndex(new Date()));

  const { containerRef, onKeyDown } = usePeriodGridNavigation({
    focusIndex,
    setFocusIndex,
    perYear: 12,
    columns: COLUNAS,
    minIndex: minMonthIndex,
    maxIndex: maxMonthIndex,
  });

  useEffect(() => {
    if (!autoFocus) return;
    containerRef.current
      ?.querySelector<HTMLElement>('[tabindex="0"][data-period-index]')
      ?.focus();
  }, [autoFocus, containerRef]);

  const isDisabled = (index: number) =>
    (minMonthIndex !== null && index < minMonthIndex) ||
    (maxMonthIndex !== null && index > maxMonthIndex);

  const pick = (index: number) => {
    if (isDisabled(index)) return;
    onPick(new Date(Math.floor(index / 12), index % 12, 1));
  };

  const changeYear = (delta: number): void => {
    let next = focusIndex + delta * 12;
    if (minMonthIndex !== null && next < minMonthIndex) next = minMonthIndex;
    if (maxMonthIndex !== null && next > maxMonthIndex) next = maxMonthIndex;
    setFocusIndex(next);
  };

  const prevDisabled =
    minMonthIndex !== null && (viewYear - 1) * 12 + 11 < minMonthIndex;
  const nextDisabled =
    maxMonthIndex !== null && (viewYear + 1) * 12 > maxMonthIndex;

  const handleRootKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    }
  };

  const rows = [0, 1, 2, 3].map((row) =>
    Array.from({ length: COLUNAS }, (_, col) => row * COLUNAS + col),
  );

  return (
    <div
      className={cn("min-w-75 rounded-md bg-popover p-2 text-popover-foreground", className)}
      role="group"
      aria-label={ariaLabel}
      onKeyDown={handleRootKeyDown}
    >
      <div className="flex items-center justify-between border-b px-2 py-2">
        <button
          type="button"
          aria-label="Ano anterior"
          onClick={() => changeYear(-1)}
          disabled={prevDisabled}
          className="flex size-8 items-center justify-center rounded outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft aria-hidden className="size-4" />
        </button>

        <p
          id={yearLabelId}
          aria-live="polite"
          className="text-lg font-medium select-none"
        >
          {viewYear}
        </p>

        <button
          type="button"
          aria-label="Próximo ano"
          onClick={() => changeYear(1)}
          disabled={nextDisabled}
          className="flex size-8 items-center justify-center rounded outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>

      <div
        ref={containerRef}
        role="grid"
        aria-labelledby={yearLabelId}
        className="flex flex-col gap-2 p-2"
      >
        {rows.map((row) => (
          <div role="row" key={row[0]} className="grid grid-cols-3 gap-2">
            {row.map((idx) => {
              const monthIndex = viewYear * 12 + idx;
              const isSelected = monthIndex === selectedIndex;
              const disabled = isDisabled(monthIndex);
              const label = MESES_LONGOS[idx];
              return (
                <div
                  role="gridcell"
                  key={idx}
                  aria-selected={isSelected}
                >
                  <button
                    type="button"
                    data-period-index={monthIndex}
                    tabIndex={monthIndex === focusIndex ? 0 : -1}
                    aria-label={`${label} de ${viewYear}`}
                    aria-disabled={disabled || undefined}
                    aria-current={monthIndex === todayIndex ? "date" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm transition outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                      disabled
                        ? "cursor-not-allowed opacity-40"
                        : isSelected
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted",
                      monthIndex === todayIndex &&
                        !isSelected &&
                        "font-semibold underline underline-offset-4",
                    )}
                    onFocus={() => setFocusIndex(monthIndex)}
                    onKeyDown={(event) => onKeyDown(event, monthIndex)}
                    onClick={() => pick(monthIndex)}
                  >
                    <span className="capitalize">{label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export { MonthYearPicker };
export type { MonthYearPickerProps };
