import React, {
  useState,
  useEffect,
  useId,
  useLayoutEffect,
  forwardRef,
  useMemo,
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { CalendarIcon } from "lucide-react";
import { useRenderSync } from "@/hooks/useRenderSync";
import { dateMatchModifiers, type Matcher } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

type CalendarProps = React.ComponentProps<typeof Calendar>;
import { Input } from "@/components/ui/input";
import { FloatingField, FloatingLabel } from "./floating-field";
import { MonthYearPicker } from "./month-year-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "cn";
import { clampMonthToRange } from "@/utils/clampMonth";
import { jumpFocus } from "@/utils/focusHelper";
import { findPortalContainer } from "@/utils/portalContainer";
import { FieldErrorMessage, SrOnly } from "./date-picker-shared";
import {
  joinIds,
  labelText,
  useMergedRef,
} from "./date-picker-utils";

interface CursorPosition {
  start: number;
  end: number;
}

interface FormatConfig {
  maxDigits: number;
  formatDigits: (digits: string) => string;
  parseToDate: (masked: string) => Date | undefined;
  formatDate: (date: Date | undefined) => string;
  calendarSelectToMasked: (date: Date) => string;
}

type DateFormat = "DDMMYYYY" | "MMYYYY";

type CalendarLimit = Date | string | null | undefined;

function parseLimit(value: CalendarLimit): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const text = String(value).trim();
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const date = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3]),
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const brMatch = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    const date = new Date(
      Number(brMatch[3]),
      Number(brMatch[2]) - 1,
      Number(brMatch[1]),
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

interface FloatingLabelCalendarProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  value?: string;
  onChange?: (value: string) => void;
  onDateChange?: (date: Date | null) => void;
  format?: DateFormat;
  id?: string;
  label?: React.ReactNode;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  uppercase?: boolean;
  minDate?: CalendarLimit;
  maxDate?: CalendarLimit;
  /**
   * Datas indisponíveis (matchers do react-day-picker: `Date`, `Date[]`,
   * `{ before }`, `{ after }`, `{ from, to }`, `{ dayOfWeek: [0, 6] }` ou função).
   * Ficam desabilitadas no calendário e, se digitadas, marcam o campo como inválido.
   */
  disabledDates?: Matcher | Matcher[];
  /**
   * Mensagem de erro externa (ex.: validação do formulário). Marca o campo com
   * `aria-invalid` e é ligada por `aria-describedby`.
   */
  error?: React.ReactNode;
  /** Valida a digitação (data incompleta/inexistente/indisponível). @default true */
  validateInput?: boolean;
  /** Props extras repassadas ao `Calendar` (ex.: `numberOfMonths`, `showWeekNumber`, `locale`). */
  calendarProps?: Omit<
    CalendarProps,
    "mode" | "selected" | "onSelect" | "month" | "onMonthChange" | "required"
  >;
}

function digitsOnly(s: string | number | null | undefined): string {
  return String(s || "").replace(/\D+/g, "");
}

function formatDigitsToDDMMYYYY(digits: string): string {
  const d = digits.slice(0, 8);
  const parts: string[] = [];

  if (d.length >= 2) {
    parts.push(d.slice(0, 2));
    if (d.length >= 4) {
      parts.push(d.slice(2, 4));
      if (d.length > 4) parts.push(d.slice(4));
    } else if (d.length > 2) {
      parts.push(d.slice(2));
    }
  } else if (d.length > 0) {
    parts.push(d);
  }

  return parts.join("/");
}

function formatDigitsToMMYYYY(digits: string): string {
  const d = digits.slice(0, 6);
  const parts: string[] = [];

  if (d.length >= 2) {
    parts.push(d.slice(0, 2));
    if (d.length > 2) parts.push(d.slice(2));
  } else if (d.length > 0) {
    parts.push(d);
  }

  return parts.join("/");
}

function parseDDMMYYYYToDate(masked: string): Date | undefined {
  if (!masked) return undefined;

  const d = digitsOnly(masked);
  if (d.length < 8) return undefined;

  const day = parseInt(d.slice(0, 2), 10);
  const month = parseInt(d.slice(2, 4), 10);
  const year = parseInt(d.slice(4, 8), 10);

  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year))
    return undefined;

  if (month < 1 || month > 12) return undefined;
  if (year < 1900 || year > 2100) return undefined;

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return date;
}

function parseMMYYYYToDate(masked: string): Date | undefined {
  if (!masked) return undefined;

  const d = digitsOnly(masked);
  if (d.length < 6) return undefined;

  const month = parseInt(d.slice(0, 2), 10);
  const year = parseInt(d.slice(2, 6), 10);

  if (Number.isNaN(month) || Number.isNaN(year)) return undefined;
  if (month < 1 || month > 12) return undefined;
  if (year < 1900 || year > 2100) return undefined;

  return new Date(year, month - 1, 1);
}

function formatDateToDDMMYYYY(date: Date | undefined): string {
  if (!date) return "";

  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();

  return `${dd}/${mm}/${yyyy}`;
}

function formatDateToMMYYYY(date: Date | undefined): string {
  if (!date) return "";

  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();

  return `${mm}/${yyyy}`;
}

const FORMATS: Record<DateFormat, FormatConfig> = {
  DDMMYYYY: {
    maxDigits: 8,
    formatDigits: formatDigitsToDDMMYYYY,
    parseToDate: parseDDMMYYYYToDate,
    formatDate: formatDateToDDMMYYYY,
    calendarSelectToMasked: (date) => formatDateToDDMMYYYY(date),
  },
  MMYYYY: {
    maxDigits: 6,
    formatDigits: formatDigitsToMMYYYY,
    parseToDate: parseMMYYYYToDate,
    formatDate: formatDateToMMYYYY,
    calendarSelectToMasked: (date) => formatDateToMMYYYY(date),
  },
};

const FloatingLabelCalendar = forwardRef<
  HTMLInputElement,
  FloatingLabelCalendarProps
>(
  (
    {
      value,
      onChange,
      onDateChange,
      format = "DDMMYYYY",
      id: idProp,
      label = "Data",
      className = "",
      labelClassName,
      alwaysFloatingLabel = false,
      disabled,
      uppercase = false,
      minDate,
      maxDate,
      disabledDates,
      error,
      validateInput = true,
      calendarProps,
      onBlur,
      onKeyDown,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? `date-${autoId}`;
    const hintId = `${id}-formato`;
    const errorId = `${id}-erro`;
    const fmtKey: DateFormat = format === "MMYYYY" ? "MMYYYY" : "DDMMYYYY";
    const fmt = FORMATS[fmtKey];

    const parsedMinDate = useMemo(() => parseLimit(minDate), [minDate]);
    const parsedMaxDate = useMemo(() => parseLimit(maxDate), [maxDate]);

    const clampMonth = (date: Date): Date =>
      clampMonthToRange(date, parsedMinDate, parsedMaxDate);

    const clampTypedDate = (date: Date): Date => {
      if (fmtKey === "MMYYYY") {
        const monthIndex = date.getFullYear() * 12 + date.getMonth();
        if (parsedMinDate) {
          const minMonthIndex =
            parsedMinDate.getFullYear() * 12 + parsedMinDate.getMonth();
          if (monthIndex < minMonthIndex) {
            return new Date(
              parsedMinDate.getFullYear(),
              parsedMinDate.getMonth(),
              1,
            );
          }
        }
        if (parsedMaxDate) {
          const maxMonthIndex =
            parsedMaxDate.getFullYear() * 12 + parsedMaxDate.getMonth();
          if (monthIndex > maxMonthIndex) {
            return new Date(
              parsedMaxDate.getFullYear(),
              parsedMaxDate.getMonth(),
              1,
            );
          }
        }
        return date;
      }

      if (parsedMinDate && date.getTime() < parsedMinDate.getTime()) {
        return new Date(parsedMinDate);
      }
      if (parsedMaxDate && date.getTime() > parsedMaxDate.getTime()) {
        return new Date(parsedMaxDate);
      }
      return date;
    };

    const [localDisplay, setDisplay] = useState(() => value ?? "");
    // Controlado: `value` é a fonte de verdade (o pai pode recusar a mudança).
    const display = value !== undefined ? value : localDisplay;
    const [open, setOpen] = useState(false);
    const [month, setMonth] = useState(() => clampMonth(new Date()));
    // Só acusa "data incompleta" depois que o usuário sai do campo.
    const [touched, setTouched] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useMergedRef(inputRef, ref);
    const cursorPositionRef = useRef<CursorPosition | null>(null);

    // Container do portal resolvido na abertura: ler `inputRef.current` durante
    // o render é proibido pelo React Compiler (react-hooks/refs).
    const [portalContainer, setPortalContainer] = useState<
      HTMLElement | undefined
    >(undefined);

    const handleOpenChange = (next: boolean) => {
      if (next) {
        setPortalContainer(findPortalContainer(inputRef.current));
      }
      setOpen(next);
    };

    useLayoutEffect(() => {
      if (cursorPositionRef.current !== null && inputRef.current) {
        const { start, end } = cursorPositionRef.current;
        try {
          const el = inputRef.current;
          if (
            typeof el.setSelectionRange === "function" &&
            el.type !== "number"
          ) {
            el.setSelectionRange(start, end);
          }
        } catch (e) {
          console.error(e);
        } finally {
          cursorPositionRef.current = null;
        }
      }
    });

    const selectedDate = useMemo(() => {
      if (!display) return undefined;
      return fmt.parseToDate(display);
    }, [display, fmt]);

    useRenderSync([selectedDate], () => {
      if (selectedDate) setMonth(selectedDate);
    }, true);

    const focusTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(focusTimerRef.current), []);

    const isDisabledDate = (date: Date): boolean =>
      fmtKey === "DDMMYYYY" && disabledDates !== undefined
        ? dateMatchModifiers(date, disabledDates)
        : false;

    const formatHint = fmtKey === "MMYYYY" ? "MM/AAAA" : "DD/MM/AAAA";
    const typedDigits = digitsOnly(display).length;
    let validationMessage: string | null = null;
    if (validateInput && display) {
      if (typedDigits >= fmt.maxDigits && !selectedDate) {
        validationMessage = `Data inválida. Use o formato ${formatHint}.`;
      } else if (typedDigits < fmt.maxDigits && touched) {
        validationMessage = `Data incompleta. Use o formato ${formatHint}.`;
      } else if (selectedDate && isDisabledDate(selectedDate)) {
        validationMessage = "Data indisponível. Escolha outra data.";
      }
    }
    const hasExternalError =
      error !== undefined && error !== null && error !== false && error !== "";
    const invalid =
      hasExternalError ||
      validationMessage !== null ||
      ariaInvalid === true ||
      ariaInvalid === "true";

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
      const inputEl = e.target;
      const cursorStart = inputEl.selectionStart ?? 0;

      const raw = String(e.target.value || "");
      let cleaned = digitsOnly(raw);

      if (uppercase) {
        cleaned = String(cleaned || "").toUpperCase();
      }

      const only = cleaned.slice(0, fmt.maxDigits);
      const masked = fmt.formatDigits(only);
      let finalMasked = masked;
      let finalParsed = fmt.parseToDate(masked);
      if (finalParsed) {
        const clamped = clampTypedDate(finalParsed);
        if (clamped.getTime() !== finalParsed.getTime()) {
          finalMasked = fmt.formatDate(clamped);
          finalParsed = clamped;
        }
      }

      let newCursorPos = cursorStart;

      if (finalMasked !== masked) {
        newCursorPos = finalMasked.length;
      } else if (masked.length < display.length) {
        newCursorPos = cursorStart;
        while (newCursorPos > 0 && !/\d/.test(masked[newCursorPos - 1])) {
          newCursorPos--;
        }
      } else {
        let targetDataChars = 0;
        for (let i = 0; i < cursorStart && i < raw.length; i++) {
          if (/\d/.test(raw[i])) targetDataChars++;
        }

        let currentDataChars = 0;
        newCursorPos = 0;
        for (let i = 0; i < masked.length; i++) {
          if (/\d/.test(masked[i])) {
            if (currentDataChars === targetDataChars) break;
            currentDataChars++;
          }
          newCursorPos = i + 1;
        }
      }

      setDisplay(finalMasked);
      if (!finalMasked) setTouched(false);
      cursorPositionRef.current = { start: newCursorPos, end: newCursorPos };

      if (typeof onChange === "function") onChange(finalMasked);

      if (typeof onDateChange === "function") {
        onDateChange(finalParsed ?? null);
      }
    };

    const handleSelectCalendar = (selDate: Date | undefined): void => {
      setTouched(false);
      if (!selDate) {
        setDisplay("");
        if (typeof onChange === "function") onChange("");
        if (typeof onDateChange === "function") onDateChange(null);
        setOpen(false);
        return;
      }

      const normalized = new Date(
        selDate.getFullYear(),
        selDate.getMonth(),
        selDate.getDate(),
      );
      const clampedSelect = clampTypedDate(
        fmtKey === "MMYYYY"
          ? new Date(normalized.getFullYear(), normalized.getMonth(), 1)
          : normalized,
      );

      if (fmtKey === "MMYYYY") {
        const masked = fmt.calendarSelectToMasked(clampedSelect);
        setDisplay(masked);
        if (typeof onChange === "function") onChange(masked);
        if (typeof onDateChange === "function") onDateChange(clampedSelect);
        setOpen(false);
        return;
      }

      const masked = fmt.calendarSelectToMasked(clampedSelect);
      setDisplay(masked);
      if (typeof onChange === "function") onChange(masked);
      if (typeof onDateChange === "function") onDateChange(clampedSelect);
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      if (e.key === "Enter") {
        setTouched(true);
        focusTimerRef.current = setTimeout(() => jumpFocus(1));
      } else if (e.key === "ArrowDown" && !disabled && !rest.readOnly) {
        // Seta para baixo (ou Alt+↓) abre o calendário, como em um combobox.
        e.preventDefault();
        handleOpenChange(true);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>): void => {
      setTouched(true);
      onBlur?.(e);
    };

    const labelString = labelText(label, "data");

    return (
      <FloatingField className={className}>
        <div className="relative">
        <Input
          autoComplete="off"
          id={id}
          ref={setInputRef}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          className={cn(
            "peer border rounded-md transition-all duration-200 pr-8 focus:outline-none truncate",
            "focus:ring-2 focus:ring-primary focus:border-primary",
            "aria-invalid:border-destructive aria-invalid:focus:ring-destructive/40",
          )}
          value={display}
          onChange={handleInputChange}
          inputMode="numeric"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={joinIds(ariaDescribedBy, hintId, (hasExternalError || validationMessage) && errorId)}
          {...rest}
        />

        <FloatingLabel
          htmlFor={id}
          data-has-value={true}
          data-always-floating={alwaysFloatingLabel ? true : undefined}
          className={cn("z-10", labelClassName)}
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
                className="absolute top-1/2 right-2 size-6 -translate-y-1/2"
                aria-label={`Selecionar ${labelString}`}
                disabled={disabled}
                // Com valor, o Tab pula o botão (↓ no campo também abre o calendário).
                tabIndex={!display ? undefined : -1}
              >
                <CalendarIcon aria-hidden className="size-3.5" />
              </Button>
            }
          />

          <PopoverContent
            className="w-auto overflow-hidden p-0"
            container={portalContainer}
            align="end"
            alignOffset={-8}
            sideOffset={10}
            aria-label={
              fmtKey === "MMYYYY"
                ? `Escolher mês: ${labelString}`
                : `Calendário: ${labelString}`
            }
            finalFocus={inputRef}
          >
            {fmtKey === "MMYYYY" ? (
              <MonthYearPicker
                initial={selectedDate || undefined}
                onPick={(dt) => handleSelectCalendar(dt)}
                onCancel={() => setOpen(false)}
                minDate={parsedMinDate}
                maxDate={parsedMaxDate}
              />
            ) : (
              <Calendar
                className="[--cell-size:--spacing(8)]"
                {...calendarProps}
                mode="single"
                selected={selectedDate}
                month={month}
                onMonthChange={setMonth}
                onSelect={handleSelectCalendar}
                startMonth={
                  parsedMinDate
                    ? new Date(
                        parsedMinDate.getFullYear(),
                        parsedMinDate.getMonth(),
                        1,
                      )
                    : undefined
                }
                endMonth={
                  parsedMaxDate
                    ? new Date(
                        parsedMaxDate.getFullYear(),
                        parsedMaxDate.getMonth(),
                        1,
                      )
                    : undefined
                }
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
            )}
          </PopoverContent>
        </Popover>
        </div>
        <SrOnly id={hintId}>Formato {formatHint}.</SrOnly>
        <FieldErrorMessage id={errorId}>
          {hasExternalError ? error : validationMessage}
        </FieldErrorMessage>
      </FloatingField>
    );
  },
);

FloatingLabelCalendar.displayName = "FloatingLabelCalendar";

export { FloatingLabelCalendar };
export type { FloatingLabelCalendarProps };
