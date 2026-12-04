import React, { forwardRef, useId, useMemo, useRef, useState } from "react";
import { CalendarIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

type CalendarProps = React.ComponentProps<typeof Calendar>;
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
  useMergedRef,
} from "./date-picker-utils";

type DateInput = Date | string | null | undefined;

type DateRangeVariant = "date" | "datetime";

type DateRangePresetDateInput = DateInput | (() => Date);

type DateRangePreset = {
  id?: string;
  label: string;
  from: DateRangePresetDateInput;
  to: DateRangePresetDateInput;
  /** Se true, inicia selecionado (somente presets customizados). */
  default?: boolean;
};

type DateRangePresetsConfig = {
  items: DateRangePreset | DateRangePreset[];
  /** id (ou label) do preset que inicia selecionado. */
  default?: string;
};

type DateRangePresetsProp =
  boolean | DateRangePreset | DateRangePreset[] | DateRangePresetsConfig;

type DateRange = {
  from: Date | null;
  to: Date | null;
};

type DateRangeObjectValue = {
  startDate?: DateInput;
  endDate?: DateInput;
  from?: DateInput;
  to?: DateInput;
};

type DateRangeValue =
  DateRangeObjectValue | readonly [DateInput, DateInput] | null;

type DateRangeChangeValue = {
  startDate: string | null;
  endDate: string | null;
};

type DateRangeChangeSource = "calendar" | "preset";

type DateRangeChangeMeta = {
  /** "preset" quando a seleção veio de um preset, "calendar" quando veio do clique direto no calendário. */
  source: DateRangeChangeSource;
  /** key do preset (id ?? label). Null quando source é "calendar". */
  presetId: string | null;
  /** label do preset. Null quando source é "calendar". */
  presetLabel: string | null;
};

type DateRangePresetSelectInfo = {
  id: string;
  label: string;
  range: DateRange;
  value: DateRangeChangeValue;
};

type FloatingLabelDateRangeCalendarProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "readOnly"
> & {
  value?: DateRangeValue;
  onChange?: (value: DateRangeChangeValue, meta: DateRangeChangeMeta) => void;
  onDateChange?: (range: DateRange) => void;
  /**
   * Chamado quando um preset é confirmado via "Aplicar" (açúcar sobre o `onChange`).
   * Para identificar a origem de qualquer mudança, use o 2º arg (`meta`) do `onChange`.
   */
  onPresetSelect?: (info: DateRangePresetSelectInfo) => void;
  /**
   * Exibe o rodapé com "Cancelar" e "Aplicar" no popover.
   * A seleção (calendário ou preset) preenche um rascunho e só é
   * confirmada no "Aplicar". @default true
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
  minDate?: DateInput;
  maxDate?: DateInput;
  numberOfMonths?: number;
  /**
   * "date" (default): somente dias, `onChange` retorna `YYYY-MM-DD`.
   * "datetime": preserva horas, `onChange` retorna `YYYY-MM-DDTHH:mm`.
   */
  variant?: DateRangeVariant;
  /**
   * Presets exibidos ao lado direito do calendário.
   * - `true`: usa os presets padrão (sem valor inicial).
   * - objeto único ou array de objetos: sobrescreve os padrões.
   * - `{ items, default }`: lista customizada + id/label do preset inicial.
   * - falsy: não exibe.
   */
  presets?: DateRangePresetsProp;
  presetsTitle?: React.ReactNode;
  presetsClassName?: string;
  /**
   * Datas indisponíveis (matchers do react-day-picker), somadas a `minDate`/`maxDate`.
   * Ex.: `{ dayOfWeek: [0, 6] }` bloqueia fins de semana.
   */
  disabledDates?: Matcher | Matcher[];
  /** Mensagem de erro externa; marca o campo com `aria-invalid`. */
  error?: React.ReactNode;
  /** Props extras repassadas ao `Calendar` (ex.: `showWeekNumber`, `locale`). */
  calendarProps?: Omit<
    CalendarProps,
    "mode" | "selected" | "onSelect" | "month" | "onMonthChange" | "numberOfMonths" | "required"
  >;
};

function buildDate(year: number, month: number, day: number): Date | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

function startOfDayDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function endOfDayDate(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  );
}

function parseDateValue(
  value: DateInput,
  variant: DateRangeVariant = "date",
): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return variant === "datetime"
      ? new Date(value.getTime())
      : startOfDayDate(value);
  }

  if (typeof value === "object") return null;

  const text = String(value).trim();
  const isoMatch = text.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/,
  );
  if (isoMatch) {
    const date = buildDate(
      Number(isoMatch[1]),
      Number(isoMatch[2]),
      Number(isoMatch[3]),
    );
    if (!date) return null;
    if (variant === "datetime" && isoMatch[4] !== undefined) {
      date.setHours(
        Number(isoMatch[4]),
        Number(isoMatch[5]),
        isoMatch[6] !== undefined ? Number(isoMatch[6]) : 0,
        0,
      );
    }
    return date;
  }

  const brMatch = text.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (brMatch) {
    const date = buildDate(
      Number(brMatch[3]),
      Number(brMatch[2]),
      Number(brMatch[1]),
    );
    if (!date) return null;
    if (variant === "datetime" && brMatch[4] !== undefined) {
      date.setHours(
        Number(brMatch[4]),
        Number(brMatch[5]),
        brMatch[6] !== undefined ? Number(brMatch[6]) : 0,
        0,
      );
    }
    return date;
  }

  return null;
}

function resolvePresetDate(
  input: DateRangePresetDateInput,
  variant: DateRangeVariant,
): Date | null {
  if (typeof input === "function") {
    try {
      const date = input();
      if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
      return variant === "datetime"
        ? new Date(date.getTime())
        : startOfDayDate(date);
    } catch {
      return null;
    }
  }
  return parseDateValue(input, variant);
}

function normalizeRangeValue(
  value: DateRangeValue | undefined,
  variant: DateRangeVariant = "date",
): DateRange {
  if (!value) return { from: null, to: null };

  if (Array.isArray(value)) {
    return {
      from: parseDateValue(value[0], variant),
      to: parseDateValue(value[1], variant),
    };
  }

  const objectValue = value as DateRangeObjectValue;
  return {
    from: parseDateValue(objectValue.startDate ?? objectValue.from, variant),
    to: parseDateValue(objectValue.endDate ?? objectValue.to, variant),
  };
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDateDisplay(date: Date | null): string {
  if (!date) return "";
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  return `${day}/${month}/${date.getFullYear()}`;
}

function formatDateValue(
  date: Date | null,
  variant: DateRangeVariant = "date",
): string | null {
  if (!date) return null;
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const base = `${date.getFullYear()}-${month}-${day}`;
  if (variant !== "datetime") return base;
  return `${base}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function buildOrderedRange(
  dateA: Date,
  dateB: Date,
): { from: Date; to: Date } {
  return dateA.getTime() <= dateB.getTime()
    ? { from: dateA, to: dateB }
    : { from: dateB, to: dateA };
}

function isSameDay(dateA: Date, dateB: Date): boolean {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

type ResolvedPreset = {
  key: string;
  label: string;
  source: DateRangePreset;
  getRange: () => DateRange;
};

function getDefaultPresets(variant: DateRangeVariant): DateRangePreset[] {
  if (variant === "datetime") {
    const hoursAgo = (hours: number) => () =>
      new Date(Date.now() - hours * 60 * 60 * 1000);
    const daysAgoExact = (days: number) => () =>
      new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const now = () => new Date();
    return [
      {
        id: "last-12-hours",
        label: "Últimas 12 horas",
        from: hoursAgo(12),
        to: now,
      },
      {
        id: "last-24-hours",
        label: "Últimas 24 horas",
        from: hoursAgo(24),
        to: now,
      },
      {
        id: "last-48-hours",
        label: "Últimas 48 horas",
        from: hoursAgo(48),
        to: now,
      },
      {
        id: "last-7-days",
        label: "Últimos 7 dias",
        from: daysAgoExact(7),
        to: now,
      },
      {
        id: "last-30-days",
        label: "Últimos 30 dias",
        from: daysAgoExact(30),
        to: now,
      },
    ];
  }

  const todayStart = () => startOfDayDate(new Date());
  const daysAgoStart = (days: number) => () => {
    const base = startOfDayDate(new Date());
    base.setDate(base.getDate() - days);
    return base;
  };
  const yesterdayStart = () => {
    const base = startOfDayDate(new Date());
    base.setDate(base.getDate() - 1);
    return base;
  };
  return [
    { id: "today", label: "Hoje", from: todayStart, to: todayStart },
    {
      id: "yesterday",
      label: "Ontem",
      from: yesterdayStart,
      to: yesterdayStart,
    },
    {
      id: "last-7-days",
      label: "Últimos 7 dias",
      from: daysAgoStart(6),
      to: todayStart,
    },
    {
      id: "last-15-days",
      label: "Últimos 15 dias",
      from: daysAgoStart(14),
      to: todayStart,
    },
    {
      id: "last-30-days",
      label: "Últimos 30 dias",
      from: daysAgoStart(29),
      to: todayStart,
    },
    {
      id: "last-90-days",
      label: "Últimos 90 dias",
      from: daysAgoStart(89),
      to: todayStart,
    },
  ];
}

function toPresetArray(
  items: DateRangePreset | DateRangePreset[],
): DateRangePreset[] {
  return Array.isArray(items) ? items : [items];
}

function resolvePresetsProp(
  prop: DateRangePresetsProp | undefined,
  variant: DateRangeVariant,
): { items: ResolvedPreset[]; defaultKey: string | null } {
  if (!prop) return { items: [], defaultKey: null };
  if (prop === true) {
    return {
      items: getDefaultPresets(variant).map((preset) => ({
        key: preset.id ?? preset.label,
        label: preset.label,
        source: preset,
        getRange: () => {
          const from = resolvePresetDate(preset.from, variant);
          const to = resolvePresetDate(preset.to, variant);
          if (from && to) return buildOrderedRange(from, to);
          return { from, to };
        },
      })),
      // Presets padrão iniciam vazios (sem valor padrão).
      defaultKey: null,
    };
  }

  let rawItems: DateRangePreset[];
  let configuredDefault: string | undefined;
  if (Array.isArray(prop)) {
    rawItems = prop;
  } else if (
    typeof prop === "object" &&
    prop !== null &&
    "items" in prop &&
    (Array.isArray((prop as DateRangePresetsConfig).items) ||
      typeof (prop as DateRangePresetsConfig).items === "object")
  ) {
    const config = prop as DateRangePresetsConfig;
    rawItems = toPresetArray(config.items);
    configuredDefault = config.default;
  } else {
    rawItems = toPresetArray(prop as DateRangePreset);
  }

  const items: ResolvedPreset[] = rawItems
    .filter(Boolean)
    .map((preset, index) => {
      const key = preset.id ?? preset.label ?? `preset-${index}`;
      return {
        key,
        label: preset.label,
        source: preset,
        getRange: () => {
          const from = resolvePresetDate(preset.from, variant);
          const to = resolvePresetDate(preset.to, variant);
          if (from && to) return buildOrderedRange(from, to);
          return { from, to };
        },
      };
    });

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

const FloatingLabelDateRangeCalendar = forwardRef<
  HTMLInputElement,
  FloatingLabelDateRangeCalendarProps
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
      numberOfMonths = 2,
      variant = "date",
      presets,
      presetsTitle = "Períodos rápidos",
      presetsClassName,
      showFooterActions = true,
      cancelLabel = "Cancelar",
      applyLabel = "Aplicar",
      footerClassName,
      disabledDates,
      error,
      calendarProps,
      onClick,
      onKeyDown,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? `date-range-${autoId}`;
    const errorId = `${id}-erro`;
    const statusId = `${id}-status`;
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useMergedRef(inputRef, ref);
    const hasError =
      error !== undefined && error !== null && error !== false && error !== "";
    const invalid = hasError || ariaInvalid === true || ariaInvalid === "true";
    const isControlled = value !== undefined;
    const { items: presetItems, defaultKey: defaultPresetKey } = useMemo(
      () => resolvePresetsProp(presets, variant),
      [presets, variant],
    );
    const hasPresets = presetItems.length > 0;

    const getDefaultRange = (): DateRange => {
      if (!defaultPresetKey) return { from: null, to: null };
      const preset = presetItems.find((item) => item.key === defaultPresetKey);
      if (!preset) return { from: null, to: null };
      return preset.getRange();
    };

    const [internalValue, setInternalValue] = useState<DateRangeValue>(() => {
      if (isControlled) return null;
      const defaultRange = getDefaultRange();
      if (!defaultRange.from && !defaultRange.to) return null;
      return {
        startDate: formatDateValue(defaultRange.from, variant),
        endDate: formatDateValue(defaultRange.to, variant),
      };
    });
    const [activePresetKey, setActivePresetKey] = useState<string | null>(
      () => defaultPresetKey,
    );
    // Último preset confirmado (sobrevive ao descarte do rascunho).
    const [committedPresetKey, setCommittedPresetKey] = useState<string | null>(
      () => defaultPresetKey,
    );
    // Marca fechamento via "Aplicar" para não descartar o rascunho no onOpenChange.
    const confirmedRef = useRef(false);
    const parsedValue = useMemo(
      () => normalizeRangeValue(isControlled ? value : internalValue, variant),
      [internalValue, isControlled, value, variant],
    );
    const [committedPresetRange, setCommittedPresetRange] = useState<DateRange>(
      parsedValue,
    );
    const isCommittedPresetCurrent =
      formatDateValue(parsedValue.from, variant) ===
        formatDateValue(committedPresetRange.from, variant) &&
      formatDateValue(parsedValue.to, variant) ===
        formatDateValue(committedPresetRange.to, variant);
    const currentPresetKey = isCommittedPresetCurrent ? committedPresetKey : null;
    const parsedMinDate = useMemo(
      () => parseDateValue(minDate, variant),
      [minDate, variant],
    );
    const parsedMaxDate = useMemo(
      () => parseDateValue(maxDate, variant),
      [maxDate, variant],
    );
    const [open, setOpen] = useState(false);
    const fieldRef = useRef<HTMLDivElement>(null);
    const [portalContainer, setPortalContainer] = useState<HTMLElement>();
    const [draftRange, setDraftRange] = useState<DateRange>(parsedValue);
    const [month, setMonth] = useState<Date>(
      () => parsedValue.from ?? parsedMaxDate ?? new Date(),
    );

    const openPopover = () => {
      if (disabled) return;
      setPortalContainer(findPortalContainer(fieldRef.current));
      setDraftRange(parsedValue);
      setActivePresetKey(currentPresetKey);
      setMonth(parsedValue.from ?? parsedMaxDate ?? new Date());
      setOpen(true);
    };

    const revertDraft = () => {
      setDraftRange(parsedValue);
      setActivePresetKey(currentPresetKey);
    };

    const emitChange = (range: DateRange, preset: ResolvedPreset | null = null) => {
      const nextValue: DateRangeChangeValue = {
        startDate: formatDateValue(range.from, variant),
        endDate: formatDateValue(range.to, variant),
      };
      const meta: DateRangeChangeMeta = preset
        ? {
            source: "preset",
            presetId: preset.key,
            presetLabel: preset.label,
          }
        : { source: "calendar", presetId: null, presetLabel: null };

      setActivePresetKey(preset?.key ?? null);
      setCommittedPresetKey(preset?.key ?? null);
      setCommittedPresetRange(range);
      if (!isControlled) setInternalValue(nextValue);
      onChange?.(nextValue, meta);
      onDateChange?.(range);
      return nextValue;
    };

    /** Confirma sem passar pelo "Aplicar" (usado com `showFooterActions={false}`). */
    const commitImmediately = (
      range: DateRange,
      preset: ResolvedPreset | null,
    ) => {
      const nextValue = emitChange(range, preset);
      if (preset) {
        onPresetSelect?.({
          id: preset.key,
          label: preset.label,
          range,
          value: nextValue,
        });
      }
      confirmedRef.current = true;
      setOpen(false);
    };

    // Preset só preenche o rascunho; a confirmação acontece no "Aplicar".
    const handlePresetSelect = (preset: ResolvedPreset) => {
      const nextRange = preset.getRange();
      setDraftRange(nextRange);
      setActivePresetKey(preset.key);
      if (nextRange.from) setMonth(nextRange.from);
      // Sem rodapé não há "Aplicar": confirma assim que o intervalo fica completo.
      if (!showFooterActions && nextRange.from && nextRange.to) {
        commitImmediately(nextRange, preset);
      }
    };

    const isDraftComplete = Boolean(draftRange.from && draftRange.to);

    const isDraftUnchanged =
      formatDateValue(draftRange.from, variant) ===
        formatDateValue(parsedValue.from, variant) &&
      formatDateValue(draftRange.to, variant) ===
        formatDateValue(parsedValue.to, variant) &&
      activePresetKey === currentPresetKey;

    const handleApply = () => {
      if (!draftRange.from || !draftRange.to) return;
      if (!isDraftUnchanged) {
        const preset =
          presetItems.find((item) => item.key === activePresetKey) ?? null;
        const nextValue = emitChange(draftRange, preset);
        if (preset) {
          onPresetSelect?.({
            id: preset.key,
            label: preset.label,
            range: draftRange,
            value: nextValue,
          });
        }
      }
      confirmedRef.current = true;
      setOpen(false);
    };

    const handleCancel = () => {
      revertDraft();
      setOpen(false);
    };

    const computeNextRange = (date: Date): DateRange => {
      const selectedDate = startOfDayDate(date);

      // Trocar de preset para calendário inicia um intervalo independente.
      // Sem rodapé, um intervalo completo já foi confirmado: recomeça.
      if (
        activePresetKey !== null ||
        !draftRange.from ||
        (!showFooterActions && draftRange.to)
      ) {
        return { from: selectedDate, to: null };
      }

      // Pending (start selected, no end) -> complete the draft range.
      // A confirmação acontece no "Aplicar".
      // No modo datetime a seleção manual cobre o dia cheio (00:00 ⇀ 23:59).
      if (!draftRange.to) {
        const ordered = buildOrderedRange(draftRange.from, selectedDate);
        const nextRange =
          variant === "datetime"
            ? {
                from: startOfDayDate(ordered.from),
                to: endOfDayDate(ordered.to),
              }
            : ordered;
        return nextRange;
      }

      // Draft range already complete. Clicking an endpoint restarts a
      // pending selection. Clicking any other date updates the draft in
      // place (same as react-day-picker `addToRange`): before `from`
      // updates the start, otherwise updates the end.
      if (
        isSameDay(selectedDate, draftRange.from) ||
        isSameDay(selectedDate, draftRange.to)
      ) {
        return { from: selectedDate, to: null };
      }

      return variant === "datetime"
          ? selectedDate.getTime() < draftRange.from.getTime()
            ? {
                from: startOfDayDate(selectedDate),
                to: endOfDayDate(draftRange.to),
              }
            : {
                from: startOfDayDate(draftRange.from),
                to: endOfDayDate(selectedDate),
              }
          : selectedDate.getTime() < draftRange.from.getTime()
            ? { from: selectedDate, to: draftRange.to }
            : { from: draftRange.from, to: selectedDate };
    };

    const handleDateSelect = (date: Date) => {
      const nextRange = computeNextRange(date);
      setActivePresetKey(null);
      setDraftRange(nextRange);
      if (!showFooterActions && nextRange.from && nextRange.to) {
        commitImmediately(nextRange, null);
      }
    };

    const committedPreset = presetItems.find(
      (preset) => preset.key === currentPresetKey,
    );
    const displayValue = parsedValue.from
      ? committedPreset?.label ?? `${formatDateDisplay(parsedValue.from)} ⇀ ${
          parsedValue.to ? formatDateDisplay(parsedValue.to) : ""
        }`
      : "";

    const handleOpenChange = (nextOpen: boolean) => {
      if (nextOpen) {
        openPopover();
        return;
      }
      // Fechamento por fora (overlay/Escape): descarta o rascunho,
      // exceto quando o fechamento veio do "Aplicar".
      if (confirmedRef.current) confirmedRef.current = false;
      else revertDraft();
      setOpen(false);
    };

    const handleInputClick = (event: React.MouseEvent<HTMLInputElement>) => {
      openPopover();
      onClick?.(event);
    };

    const handleInputKeyDown = (
      event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
      if (event.key === "Enter" || event.key === "ArrowDown") {
        event.preventDefault();
        openPopover();
      }
      onKeyDown?.(event);
    };

    const labelString = labelText(label, "período");
    const draftSummary = draftRange.from
      ? draftRange.to
        ? `Período selecionado: de ${formatDateDisplay(draftRange.from)} a ${formatDateDisplay(draftRange.to)}.`
        : `Início: ${formatDateDisplay(draftRange.from)}. Escolha a data final.`
      : "Escolha a data inicial.";

    return (
      <FloatingField ref={fieldRef} className={className}>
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
                id={`${id}-date-picker`}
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
            className={cn("w-auto max-w-[calc(100vw-1rem)] overflow-hidden p-0")}
            align="end"
            alignOffset={-8}
            sideOffset={10}
            aria-label={`Calendário: ${labelString}`}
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
                <Calendar
                  className={cn("[--cell-size:--spacing(8)]")}
                  {...calendarProps}

                  classNames={{
                    months: "relative flex flex-row gap-2",
                    month: "flex w-auto flex-col gap-2",
                  }}
                  mode="range"
                  selected={
                    activePresetKey === null && draftRange.from
                      ? { from: draftRange.from, to: draftRange.to ?? undefined }
                      : undefined
                  }
                month={month}
                onMonthChange={setMonth}
                // `onSelect` (e não `onDayClick`): sem ele o DayPicker usa
                // seleção interna e ignora atualizações do `selected`
                // (ex.: clique em preset não refletia no calendário).
                onSelect={(_range, triggerDate) => {
                  if (triggerDate) handleDateSelect(triggerDate);
                }}
                  showOutsideDays={false}
                  numberOfMonths={numberOfMonths}
                  startMonth={parsedMinDate ?? undefined}
                  endMonth={parsedMaxDate ?? undefined}
                  disabled={[
                    ...(parsedMinDate ? [{ before: parsedMinDate }] : []),
                    ...(parsedMaxDate ? [{ after: parsedMaxDate }] : []),
                    ...(disabledDates === undefined
                      ? []
                      : Array.isArray(disabledDates)
                        ? disabledDates
                        : [disabledDates]),
                  ]}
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
                <Button type="button" variant="ghost" size="sm" onClick={handleCancel}>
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

FloatingLabelDateRangeCalendar.displayName = "FloatingLabelDateRangeCalendar";

export type {
  DateInput,
  DateRange,
  DateRangeChangeMeta,
  DateRangeChangeSource,
  DateRangeChangeValue,
  DateRangeObjectValue,
  DateRangePreset,
  DateRangePresetDateInput,
  DateRangePresetSelectInfo,
  DateRangePresetsConfig,
  DateRangePresetsProp,
  DateRangeValue,
  DateRangeVariant,
  FloatingLabelDateRangeCalendarProps,
};
export { FloatingLabelDateRangeCalendar };
