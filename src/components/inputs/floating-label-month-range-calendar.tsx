import React, { forwardRef, useId, useMemo, useRef, useState } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FloatingField, FloatingLabel } from "./floating-field";
import { getFloatingPlaceholderClass } from "./floating-field.styles";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "cn";
import { findPortalContainer } from "@/utils/portalContainer";
import { FieldErrorMessage } from "./date-picker-shared";
import {
  joinIds,
  labelText,
  monthNames,
  useMergedRef,
  usePeriodGridNavigation,
} from "./date-picker-utils";
import {
  isSameMonthRange,
  monthIndex,
  orderRange,
  type MonthRange,
} from "@/utils/monthRangeSelection";

type MonthInput = Date | string | null | undefined;

type MonthRangeObjectValue = {
  startDate?: MonthInput;
  endDate?: MonthInput;
  from?: MonthInput;
  to?: MonthInput;
};

type MonthRangeValue =
  MonthRangeObjectValue | readonly [MonthInput, MonthInput] | null;

type MonthRangeChangeValue = {
  startDate: string | null;
  endDate: string | null;
};

type MonthRangePresetDateInput = MonthInput | (() => Date);

type MonthRangePreset = {
  id?: string;
  label: string;
  from: MonthRangePresetDateInput;
  to: MonthRangePresetDateInput;
  /** Se true, inicia selecionado (somente presets customizados). */
  default?: boolean;
};

type MonthRangePresetsConfig = {
  items: MonthRangePreset | MonthRangePreset[];
  /** id (ou label) do preset que inicia selecionado. */
  default?: string;
};

type MonthRangePresetsProp =
  boolean | MonthRangePreset | MonthRangePreset[] | MonthRangePresetsConfig;

type MonthRangeChangeSource = "calendar" | "preset";

type MonthRangeChangeMeta = {
  /** "preset" quando a seleção veio de um preset, "calendar" quando veio do clique direto nos meses. */
  source: MonthRangeChangeSource;
  /** key do preset (id ?? label). Null quando source é "calendar". */
  presetId: string | null;
  /** label do preset. Null quando source é "calendar". */
  presetLabel: string | null;
};

type MonthRangePresetSelectInfo = {
  id: string;
  label: string;
  range: MonthRange;
  value: MonthRangeChangeValue;
};

type FloatingLabelMonthRangeCalendarProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "readOnly"
> & {
  value?: MonthRangeValue;
  onChange?: (
    value: MonthRangeChangeValue,
    meta: MonthRangeChangeMeta,
  ) => void;
  onDateChange?: (range: MonthRange) => void;
  /**
   * Chamado quando um preset é confirmado (açúcar sobre o `onChange`).
   * Para identificar a origem de qualquer mudança, use o 2º arg (`meta`) do `onChange`.
   */
  onPresetSelect?: (info: MonthRangePresetSelectInfo) => void;
  /**
   * Exibe o rodapé com "Cancelar" e "Aplicar" no popover.
   * A seleção (meses ou preset) preenche um rascunho e só é confirmada no
   * "Aplicar". Com `false`, o intervalo é confirmado assim que fica completo.
   * @default true
   */
  showFooterActions?: boolean;
  cancelLabel?: React.ReactNode;
  applyLabel?: React.ReactNode;
  footerClassName?: string;
  id?: string;
  label?: React.ReactNode;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  minDate?: MonthInput;
  maxDate?: MonthInput;
  dualCalendar?: boolean;
  /**
   * Presets exibidos ao lado direito dos meses.
   * - `true`: usa os presets padrão (sem valor inicial).
   * - objeto único ou array de objetos: sobrescreve os padrões.
   * - `{ items, default }`: lista customizada + id/label do preset inicial.
   * - falsy: não exibe.
   */
  presets?: MonthRangePresetsProp;
  presetsTitle?: React.ReactNode;
  presetsClassName?: string;
  /** Mensagem de erro externa; marca o campo com `aria-invalid`. */
  error?: React.ReactNode;
};

type MonthPickerProps = {
  range: MonthRange;
  minDate: Date | null;
  maxDate: Date | null;
  viewYear: number;
  onViewYearChange: (year: number) => void;
  dualCalendar: boolean;
  onSelect: (month: Date) => void;
};

type ResolvedPreset = {
  key: string;
  label: string;
  source: MonthRangePreset;
  getRange: () => MonthRange;
};

function parseMonthValue(value: MonthInput): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), 1);
  }

  const text = String(value).trim();
  const yearMonthMatch = text.match(/^(\d{4})-(\d{2})/);
  if (yearMonthMatch) {
    const year = Number(yearMonthMatch[1]);
    const month = Number(yearMonthMatch[2]);
    return month >= 1 && month <= 12 ? new Date(year, month - 1, 1) : null;
  }

  const monthYearMatch = text.match(/^(\d{2})\/(\d{4})$/);
  if (monthYearMatch) {
    const month = Number(monthYearMatch[1]);
    const year = Number(monthYearMatch[2]);
    return month >= 1 && month <= 12 ? new Date(year, month - 1, 1) : null;
  }

  return null;
}

function resolvePresetMonth(input: MonthRangePresetDateInput): Date | null {
  if (typeof input === "function") {
    try {
      return parseMonthValue(input());
    } catch {
      return null;
    }
  }
  return parseMonthValue(input);
}

function normalizeRangeValue(value: MonthRangeValue | undefined): MonthRange {
  if (!value) return { from: null, to: null };

  if (Array.isArray(value)) {
    return {
      from: parseMonthValue(value[0]),
      to: parseMonthValue(value[1]),
    };
  }

  const rangeValue = value as MonthRangeObjectValue;
  return {
    from: parseMonthValue(rangeValue.startDate ?? rangeValue.from),
    to: parseMonthValue(rangeValue.endDate ?? rangeValue.to),
  };
}

function formatMonthDisplay(date: Date | null): string {
  if (!date) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${month}/${date.getFullYear()}`;
}

function formatMonthValue(date: Date | null): string | null {
  if (!date) return null;
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

function getDefaultPresets(): MonthRangePreset[] {
  const monthsAgo = (months: number) => () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() - months, 1);
  };
  const currentMonth = monthsAgo(0);
  const previousYear = () => new Date().getFullYear() - 1;

  return [
    { id: "this-month", label: "Este mês", from: currentMonth, to: currentMonth },
    {
      id: "last-month",
      label: "Mês passado",
      from: monthsAgo(1),
      to: monthsAgo(1),
    },
    {
      id: "last-3-months",
      label: "Últimos 3 meses",
      from: monthsAgo(2),
      to: currentMonth,
    },
    {
      id: "last-6-months",
      label: "Últimos 6 meses",
      from: monthsAgo(5),
      to: currentMonth,
    },
    {
      id: "last-12-months",
      label: "Últimos 12 meses",
      from: monthsAgo(11),
      to: currentMonth,
    },
    {
      id: "this-year",
      label: "Este ano",
      from: () => new Date(new Date().getFullYear(), 0, 1),
      to: currentMonth,
    },
    {
      id: "last-year",
      label: "Ano passado",
      from: () => new Date(previousYear(), 0, 1),
      to: () => new Date(previousYear(), 11, 1),
    },
  ];
}

function toResolvedPreset(
  preset: MonthRangePreset,
  index: number,
): ResolvedPreset {
  return {
    key: preset.id ?? preset.label ?? `preset-${index}`,
    label: preset.label,
    source: preset,
    getRange: () => {
      const from = resolvePresetMonth(preset.from);
      const to = resolvePresetMonth(preset.to);
      if (from && to) return orderRange(from, to);
      return { from, to };
    },
  };
}

function resolvePresetsProp(prop: MonthRangePresetsProp | undefined): {
  items: ResolvedPreset[];
  defaultKey: string | null;
} {
  if (!prop) return { items: [], defaultKey: null };
  if (prop === true) {
    // Presets padrão iniciam vazios (sem valor padrão).
    return { items: getDefaultPresets().map(toResolvedPreset), defaultKey: null };
  }

  let rawItems: MonthRangePreset[];
  let configuredDefault: string | undefined;
  if (Array.isArray(prop)) {
    rawItems = prop;
  } else if (
    typeof prop === "object" &&
    "items" in prop &&
    typeof prop.items === "object"
  ) {
    rawItems = Array.isArray(prop.items) ? prop.items : [prop.items];
    configuredDefault = prop.default;
  } else {
    rawItems = [prop as MonthRangePreset];
  }

  const items = rawItems.filter(Boolean).map(toResolvedPreset);

  let defaultKey: string | null = null;
  if (configuredDefault) {
    const found = items.find(
      (item) =>
        item.key === configuredDefault || item.label === configuredDefault,
    );
    if (found) defaultKey = found.key;
  }
  if (!defaultKey) {
    const flagged = items.find((item) => item.source.default === true);
    if (flagged) defaultKey = flagged.key;
  }

  return { items, defaultKey };
}

function getPresetRange(
  items: ResolvedPreset[],
  key: string | null,
): MonthRange {
  const preset = key ? items.find((item) => item.key === key) : undefined;
  return preset ? preset.getRange() : { from: null, to: null };
}

function getInitialViewYear(range: MonthRange, maxDate: Date | null): number {
  return (range.from ?? maxDate ?? new Date()).getFullYear();
}

const MESES_CURTOS = monthNames("short");
const MESES_LONGOS = monthNames("long");

function MonthPicker({
  range,
  minDate,
  maxDate,
  viewYear,
  onViewYearChange,
  dualCalendar,
  onSelect,
}: MonthPickerProps) {
  const baseId = useId();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const firstYear = viewYear;
  const secondYear = viewYear + 1;
  const lastVisibleYear = dualCalendar ? secondYear : firstYear;
  const startIndex = monthIndex(range.from);
  const endIndex = monthIndex(range.to);
  const minIndex = monthIndex(minDate);
  const maxIndex = monthIndex(maxDate);
  const [todayIndex] = useState(() => monthIndex(new Date()));

  // Foco "roving": começa no início do intervalo (ou no mês atual) e, se o
  // ano sair da visão pelos botões, acompanha o mesmo mês no ano exibido.
  const [focusState, setFocusState] = useState<number>(
    () => startIndex ?? endIndex ?? viewYear * 12 + new Date().getMonth(),
  );
  const focusYear = Math.floor(focusState / 12);
  const focusIndex =
    focusYear >= firstYear && focusYear <= lastVisibleYear
      ? focusState
      : viewYear * 12 + (focusState % 12);

  const { containerRef, onKeyDown } = usePeriodGridNavigation({
    focusIndex,
    setFocusIndex: setFocusState,
    perYear: 12,
    columns: 3,
    minIndex,
    maxIndex,
    ensureVisible: (index) => {
      const year = Math.floor(index / 12);
      if (year < firstYear) onViewYearChange(year);
      else if (year > lastVisibleYear)
        onViewYearChange(dualCalendar ? year - 1 : year);
    },
  });

  // Faixa contínua: o intervalo completo ou a prévia até o mês sob o mouse.
  const previewIndex =
    startIndex !== null && endIndex === null ? hoveredIndex : null;
  const bandStart =
    endIndex !== null
      ? startIndex
      : previewIndex !== null && startIndex !== null
        ? Math.min(startIndex, previewIndex)
        : null;
  const bandEnd =
    endIndex !== null
      ? endIndex
      : previewIndex !== null && startIndex !== null
        ? Math.max(startIndex, previewIndex)
        : null;

  const renderYear = (year: number, second = false) => {
    const headingId = `${baseId}-${year}`;
    const rows = [0, 1, 2, 3].map((row) => [row * 3, row * 3 + 1, row * 3 + 2]);
    return (
      <section
        className={cn("w-full", dualCalendar && "w-55 group")}
        key={year}
        aria-labelledby={headingId}
      >
        <div className="flex items-center justify-between border-b px-2 py-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Ano anterior"
            className={cn("h-8 w-8", second && "group-last:hidden")}
            disabled={Boolean(minDate && viewYear <= minDate.getFullYear())}
            onClick={() => onViewYearChange(viewYear - 1)}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </Button>
          <p
            id={headingId}
            aria-live="polite"
            className="mx-auto select-none text-lg font-medium"
          >
            {year}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Próximo ano"
            className={cn(
              "h-8 w-8",
              dualCalendar && !second && "group-first:hidden",
            )}
            disabled={Boolean(
              maxDate &&
              (dualCalendar
                ? secondYear >= maxDate.getFullYear()
                : viewYear >= maxDate.getFullYear()),
            )}
            onClick={() => onViewYearChange(viewYear + 1)}
          >
            <ChevronRight aria-hidden className="size-4" />
          </Button>
        </div>
        {/* Sem gap horizontal: a faixa do intervalo fica contínua na linha. */}
        <div
          role="grid"
          aria-labelledby={headingId}
          aria-multiselectable="true"
          className="flex flex-col gap-y-2 p-2"
        >
          {rows.map((row) => (
            <div role="row" key={row[0]} className="grid grid-cols-3">
              {row.map((month) => {
                const index = year * 12 + month;
                const isDisabled =
                  (minIndex !== null && index < minIndex) ||
                  (maxIndex !== null && index > maxIndex);
                const isStart = index === startIndex;
                const isEnd = index === endIndex;
                const isMiddle =
                  startIndex !== null &&
                  endIndex !== null &&
                  index > startIndex &&
                  index < endIndex;
                const isBand =
                  bandStart !== null &&
                  bandEnd !== null &&
                  bandStart !== bandEnd &&
                  index >= bandStart &&
                  index <= bandEnd;
                const column = month % 3;
                const isSelected = isStart || isEnd || isMiddle;
                const longName = `${MESES_LONGOS[month]} de ${year}`;
                const ariaLabel = isStart
                  ? `${longName}, início do período`
                  : isEnd
                    ? `${longName}, fim do período`
                    : longName;

                return (
                  <div
                    key={index}
                    role="gridcell"
                    aria-selected={isSelected}
                    className={cn(
                      isBand && "bg-muted",
                      isBand &&
                        (index === bandStart || column === 0) &&
                        "rounded-l-md",
                      isBand &&
                        (index === bandEnd || column === 2) &&
                        "rounded-r-md",
                    )}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      data-period-index={index}
                      tabIndex={index === focusIndex ? 0 : -1}
                      aria-disabled={isDisabled || undefined}
                      aria-label={ariaLabel}
                      aria-current={index === todayIndex ? "date" : undefined}
                      className={cn(
                        "h-9 w-full font-normal capitalize",
                        isBand &&
                          "rounded-none text-foreground hover:bg-transparent hover:text-foreground",
                        (isStart || isEnd) &&
                          "rounded-md bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                        isDisabled &&
                          "cursor-not-allowed opacity-50 hover:bg-transparent",
                        index === todayIndex &&
                          !isStart &&
                          !isEnd &&
                          "underline underline-offset-4",
                      )}
                      onMouseEnter={() => setHoveredIndex(index)}
                      onFocus={() => {
                        setHoveredIndex(index);
                        setFocusState(index);
                      }}
                      onKeyDown={(event) => onKeyDown(event, index)}
                      onClick={() => {
                        if (!isDisabled) onSelect(new Date(year, month, 1));
                      }}
                    >
                      <span aria-hidden>{MESES_CURTOS[month]}</span>
                    </Button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn("bg-popover p-2 text-popover-foreground", dualCalendar ? "w-auto" : "min-w-75")}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div className={cn("flex flex-col gap-3", dualCalendar && "md:flex-row")}>
        {renderYear(firstYear)}
        {dualCalendar ? renderYear(secondYear, true) : null}
      </div>
    </div>
  );
}

const FloatingLabelMonthRangeCalendar = forwardRef<
  HTMLInputElement,
  FloatingLabelMonthRangeCalendarProps
>(
  (
    {
      value,
      onChange,
      onDateChange,
      onPresetSelect,
      id: idProp,
      label = "Período",
      className,
      inputClassName,
      labelClassName,
      alwaysFloatingLabel = false,
      disabled,
      minDate,
      maxDate,
      dualCalendar = false,
      presets,
      presetsTitle = "Períodos rápidos",
      presetsClassName,
      showFooterActions = true,
      cancelLabel = "Cancelar",
      applyLabel = "Aplicar",
      footerClassName,
      error,
      onClick,
      onKeyDown,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? `month-range-${autoId}`;
    const errorId = `${id}-erro`;
    const statusId = `${id}-status`;
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useMergedRef(inputRef, ref);
    const hasError =
      error !== undefined && error !== null && error !== false && error !== "";
    const invalid = hasError || ariaInvalid === true || ariaInvalid === "true";
    const isControlled = value !== undefined;
    const { items: presetItems, defaultKey: defaultPresetKey } = useMemo(
      () => resolvePresetsProp(presets),
      [presets],
    );
    const hasPresets = presetItems.length > 0;

    const [internalValue, setInternalValue] = useState<MonthRangeValue>(() => {
      if (isControlled) return null;
      const defaultRange = getPresetRange(presetItems, defaultPresetKey);
      if (!defaultRange.from && !defaultRange.to) return null;
      return {
        startDate: formatMonthValue(defaultRange.from),
        endDate: formatMonthValue(defaultRange.to),
      };
    });
    const parsedValue = useMemo(
      () => normalizeRangeValue(isControlled ? value : internalValue),
      [internalValue, isControlled, value],
    );
    // Último preset confirmado. Só vale enquanto o valor atual for o intervalo dele.
    const [committedPreset, setCommittedPreset] = useState<{
      key: string | null;
      range: MonthRange;
    }>(() => ({
      key: defaultPresetKey,
      range: getPresetRange(presetItems, defaultPresetKey),
    }));
    const currentPresetKey = isSameMonthRange(
      parsedValue,
      committedPreset.range,
    )
      ? committedPreset.key
      : null;
    const parsedMinDate = useMemo(() => parseMonthValue(minDate), [minDate]);
    const parsedMaxDate = useMemo(() => parseMonthValue(maxDate), [maxDate]);
    const [open, setOpen] = useState(false);
    const [draftRange, setDraftRange] = useState<MonthRange>(parsedValue);
    const [activePresetKey, setActivePresetKey] = useState<string | null>(
      null,
    );
    const [viewYear, setViewYear] = useState(() =>
      getInitialViewYear(parsedValue, parsedMaxDate),
    );
    const fieldRef = useRef<HTMLDivElement>(null);
    const [portalContainer, setPortalContainer] = useState<HTMLElement>();
    const fieldPointerDownRef = useRef(false);

    const openPopover = () => {
      if (disabled || open) return;
      setPortalContainer(findPortalContainer(fieldRef.current));
      // Cada abertura começa um rascunho novo a partir do valor confirmado.
      setDraftRange(parsedValue);
      setActivePresetKey(currentPresetKey);
      setViewYear(getInitialViewYear(parsedValue, parsedMaxDate));
      setOpen(true);
    };

    const closePopover = () => {
      fieldPointerDownRef.current = false;
      setOpen(false);
    };

    const commitRange = (range: MonthRange, preset: ResolvedPreset | null) => {
      const nextValue: MonthRangeChangeValue = {
        startDate: formatMonthValue(range.from),
        endDate: formatMonthValue(range.to),
      };
      const meta: MonthRangeChangeMeta = preset
        ? { source: "preset", presetId: preset.key, presetLabel: preset.label }
        : { source: "calendar", presetId: null, presetLabel: null };

      setCommittedPreset({ key: preset?.key ?? null, range });
      if (!isControlled) setInternalValue(nextValue);
      onChange?.(nextValue, meta);
      onDateChange?.(range);
      if (preset) {
        onPresetSelect?.({
          id: preset.key,
          label: preset.label,
          range,
          value: nextValue,
        });
      }
    };

    const isDraftComplete = Boolean(draftRange.from && draftRange.to);
    const isDraftUnchanged =
      isSameMonthRange(draftRange, parsedValue) &&
      activePresetKey === currentPresetKey;

    const handleApply = () => {
      if (!isDraftComplete) return;
      if (!isDraftUnchanged) {
        const preset =
          presetItems.find((item) => item.key === activePresetKey) ?? null;
        commitRange(draftRange, preset);
      }
      closePopover();
    };

    // Preset só preenche o rascunho; a confirmação acontece no "Aplicar".
    const handlePresetSelect = (preset: ResolvedPreset) => {
      const nextRange = preset.getRange();
      setDraftRange(nextRange);
      setActivePresetKey(preset.key);
      if (nextRange.from) setViewYear(nextRange.from.getFullYear());

      if (!showFooterActions && nextRange.from && nextRange.to) {
        commitRange(nextRange, preset);
        closePopover();
      }
    };

    const handleMonthSelect = (date: Date) => {
      const selectedMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const selectedIndex = monthIndex(selectedMonth) ?? 0;
      const fromIndex = monthIndex(draftRange.from);
      const toIndex = monthIndex(draftRange.to);
      let nextRange: MonthRange;

      if (
        // Trocar de preset para os meses inicia um intervalo independente.
        activePresetKey !== null ||
        !draftRange.from ||
        fromIndex === null ||
        // Sem rodapé, um intervalo completo já foi confirmado: recomeça.
        (!showFooterActions && toIndex !== null)
      ) {
        nextRange = { from: selectedMonth, to: null };
      } else if (toIndex === null) {
        nextRange = orderRange(draftRange.from, selectedMonth);
      } else if (selectedIndex === fromIndex || selectedIndex === toIndex) {
        // Clique numa ponta reinicia a seleção.
        nextRange = { from: selectedMonth, to: null };
      } else if (selectedIndex < fromIndex) {
        // Intervalo completo: antes do início move o início, senão move o fim.
        nextRange = { from: selectedMonth, to: draftRange.to };
      } else {
        nextRange = { from: draftRange.from, to: selectedMonth };
      }

      setActivePresetKey(null);
      setDraftRange(nextRange);

      if (!showFooterActions && nextRange.from && nextRange.to) {
        commitRange(nextRange, null);
        closePopover();
      }
    };

    const handleOpenChange: React.ComponentProps<
      typeof Popover
    >["onOpenChange"] = (nextOpen, details) => {
      // Keep pointer focus/click dismissal from racing the input's own toggle.
      const focusTarget =
        details.event instanceof FocusEvent
          ? details.event.relatedTarget
          : null;
      if (
        !nextOpen &&
        ((details.reason === "outside-press" &&
          details.event.target instanceof Node &&
          fieldRef.current?.contains(details.event.target)) ||
          (details.reason === "focus-out" &&
            fieldPointerDownRef.current &&
            focusTarget instanceof Node &&
            fieldRef.current?.contains(focusTarget)))
      ) {
        return;
      }

      // Fechamento por fora (overlay/Escape) descarta o rascunho.
      if (nextOpen) openPopover();
      else closePopover();
    };

    const handleInputClick = (event: React.MouseEvent<HTMLInputElement>) => {
      fieldPointerDownRef.current = false;
      if (open) closePopover();
      else openPopover();
      onClick?.(event);
    };

    const handleInputKeyDown = (
      event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
      fieldPointerDownRef.current = false;
      if (event.key === "Enter") {
        event.preventDefault();
        if (open) closePopover();
        else openPopover();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        openPopover();
      }
      onKeyDown?.(event);
    };

    const committedPresetLabel = presetItems.find(
      (preset) => preset.key === currentPresetKey,
    )?.label;
    const displayValue = parsedValue.from
      ? (committedPresetLabel ??
        `${formatMonthDisplay(parsedValue.from)} ⇀ ${
          parsedValue.to ? formatMonthDisplay(parsedValue.to) : ""
        }`)
      : "";

    const labelString = labelText(label, "período");
    const draftSummary = draftRange.from
      ? draftRange.to
        ? `Período selecionado: de ${formatMonthDisplay(draftRange.from)} a ${formatMonthDisplay(draftRange.to)}.`
        : `Início: ${formatMonthDisplay(draftRange.from)}. Escolha o mês final.`
      : "Escolha o mês inicial.";

    return (
      <FloatingField
        ref={fieldRef}
        className={className}
        onPointerDownCapture={() => {
          fieldPointerDownRef.current = true;
        }}
        onPointerCancelCapture={() => {
          fieldPointerDownRef.current = false;
        }}
      >
        <div className="relative">
        <Input
          {...rest}
          id={id}
          ref={setInputRef}
          autoComplete="off"
          readOnly
          value={displayValue}
          disabled={disabled}
          onClick={handleInputClick}
          onKeyDown={handleInputKeyDown}
          aria-haspopup="dialog"
          aria-invalid={invalid || undefined}
          aria-describedby={joinIds(ariaDescribedBy, hasError && errorId)}
          className={cn(
            "peer cursor-pointer border rounded-md pr-8 transition-all duration-200 focus:outline-none truncate",
            "focus:ring-2 focus:ring-primary focus:border-primary",
            "aria-invalid:border-destructive aria-invalid:focus:ring-destructive/40",
            getFloatingPlaceholderClass(
              Boolean(label),
              alwaysFloatingLabel || Boolean(rest.placeholder),
            ),
            inputClassName,
          )}
        />

        <FloatingLabel
          htmlFor={id}
          data-has-value={Boolean(displayValue)}
          data-always-floating={
            alwaysFloatingLabel || Boolean(rest.placeholder) ? true : undefined
          }
          className={labelClassName}
        >
          {label}
        </FloatingLabel>

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            render={
              <Button
                id={`${id}-month-picker`}
                type="button"
                variant="ghost"
                aria-label={`Selecionar ${labelString}`}
                disabled={disabled}
                // O próprio campo abre o popover (clique, Enter ou ↓).
                tabIndex={-1}
                className="absolute right-2 top-1/2 size-6 -translate-y-1/2"
              >
                <CalendarIcon aria-hidden className="size-3.5" />
              </Button>
            }
          />

          <PopoverContent
            container={portalContainer}
            className="w-auto max-w-[calc(100vw-1rem)] overflow-hidden p-0"
            align="end"
            alignOffset={-8}
            sideOffset={10}
            aria-label={`Escolher meses: ${labelString}`}
            aria-describedby={statusId}
            finalFocus={inputRef}
          >
            <span id={statusId} className="sr-only" aria-live="polite">
              {draftSummary}
            </span>
            <div className={cn(hasPresets && "flex flex-col sm:flex-row")}>
              <div
                className={cn("overflow-x-auto", hasPresets && "min-w-0 flex-1")}
              >
                <MonthPicker
                  range={draftRange}
                  minDate={parsedMinDate}
                  maxDate={parsedMaxDate}
                  viewYear={viewYear}
                  onViewYearChange={setViewYear}
                  dualCalendar={dualCalendar}
                  onSelect={handleMonthSelect}
                />
              </div>
              {hasPresets ? (
                <div
                  className={cn(
                    "flex w-full shrink-0 flex-col border-t sm:w-52 sm:border-t-0 sm:border-l",
                    presetsClassName,
                  )}
                >
                  {presetsTitle ? (
                    <p
                      id={`${id}-presets`}
                      className="px-3 pt-3 pb-1 text-sm font-medium select-none"
                    >
                      {presetsTitle}
                    </p>
                  ) : null}
                  <div
                    role="group"
                    aria-labelledby={presetsTitle ? `${id}-presets` : undefined}
                    aria-label={presetsTitle ? undefined : "Períodos rápidos"}
                    className="flex-1 gap-1 overflow-y-auto p-2 max-h-content"
                  >
                    {presetItems.map((preset) => {
                      const isActive = activePresetKey === preset.key;
                      return (
                        <Button
                          key={preset.key}
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-pressed={isActive}
                          onClick={() => handlePresetSelect(preset)}
                          className={cn(
                            "w-full justify-start font-normal",
                            isActive &&
                              "bg-primary/10 text-primary font-medium hover:bg-primary/10 hover:text-primary",
                          )}
                        >
                          <span className="truncate">{preset.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
            {showFooterActions ? (
              <div
                className={cn(
                  "flex items-center justify-end gap-2 border-t px-3 py-2",
                  footerClassName,
                )}
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={closePopover}
                >
                  {cancelLabel}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApply}
                  disabled={!isDraftComplete}
                >
                  {applyLabel}
                </Button>
              </div>
            ) : null}
          </PopoverContent>
        </Popover>
        </div>
        <FieldErrorMessage id={errorId}>{hasError ? error : null}</FieldErrorMessage>
      </FloatingField>
    );
  },
);

FloatingLabelMonthRangeCalendar.displayName = "FloatingLabelMonthRangeCalendar";

export type {
  FloatingLabelMonthRangeCalendarProps,
  MonthInput,
  MonthRange,
  MonthRangeChangeMeta,
  MonthRangeChangeSource,
  MonthRangeChangeValue,
  MonthRangeObjectValue,
  MonthRangePreset,
  MonthRangePresetDateInput,
  MonthRangePresetSelectInfo,
  MonthRangePresetsConfig,
  MonthRangePresetsProp,
  MonthRangeValue,
};
export { FloatingLabelMonthRangeCalendar };
