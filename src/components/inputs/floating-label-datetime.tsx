import React, {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  format,
  isValid,
  parse,
  setHours,
  setMinutes,
  setSeconds,
} from "date-fns";
import { CalendarDays } from "lucide-react";
import type { Matcher } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { FloatingField, FloatingLabel } from "./floating-field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "cn";
import { jumpFocus } from "@/utils/focusHelper";
import { findPortalContainer } from "@/utils/portalContainer";
import { useRenderSync } from "@/hooks/useRenderSync";
import { CarrosselTempo } from "./time-carousel";
import { FieldErrorMessage } from "./date-picker-shared";
import {
  joinIds,
  labelText,
  useMergedRef,
} from "./date-picker-utils";

const DATETIME_FORMAT = "dd/MM/yyyy HH:mm";

type DateTimeInput = Date | string | null | undefined;

type FloatingLabelDateTimePickerProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "readOnly"
> & {
  /** "dd/MM/yyyy HH:mm" | Date | null. Compatível com o `value` string do picker antigo. */
  value?: DateTimeInput;
  /** Emite sempre "dd/MM/yyyy HH:mm" (string vazia ao limpar). */
  onChange?: (value: string) => void;
  /** Alias legado do picker antigo (`setValue`). Usado se `onChange` não for informado. */
  setValue?: (value: string) => void;
  onDateChange?: (date: Date | null) => void;
  id?: string;
  label?: React.ReactNode;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  minDate?: DateTimeInput;
  maxDate?: DateTimeInput;
  showNowButton?: boolean;
  showClearButton?: boolean;
  /** Datas indisponíveis no calendário (matchers do react-day-picker). */
  disabledDates?: Matcher | Matcher[];
  /** Mensagem de erro externa; marca o campo com `aria-invalid`. */
  error?: React.ReactNode;
};

function startOfDayDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function parseDateTime(value: DateTimeInput): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }
  const text = String(value).trim();
  if (!text) return null;

  const candidates = [
    parse(text, DATETIME_FORMAT, new Date()),
    parse(text, "dd/MM/yyyy HH:mm:ss", new Date()),
    parse(text, "yyyy-MM-dd'T'HH:mm", new Date()),
    parse(text, "yyyy-MM-dd'T'HH:mm:ss", new Date()),
    parse(text, "dd/MM/yyyy", new Date()),
    // "yyyy-MM-dd" via `new Date` seria lido em UTC (um dia antes no Brasil).
    parse(text, "yyyy-MM-dd", new Date()),
    new Date(text),
  ];
  for (const candidate of candidates) {
    if (candidate instanceof Date && isValid(candidate)) return candidate;
  }
  return null;
}

function parseLimit(value: DateTimeInput): Date | null {
  const parsed = parseDateTime(value);
  if (!parsed) return null;
  return startOfDayDate(parsed);
}

function formatDateTime(date: Date | null): string {
  if (!date || !isValid(date)) return "";
  return format(date, DATETIME_FORMAT);
}

function clampDate(date: Date, min: Date | null, max: Date | null): Date {
  const day = startOfDayDate(date).getTime();
  if (min && day < min.getTime()) {
    const clamped = new Date(min);
    clamped.setHours(date.getHours(), date.getMinutes(), 0, 0);
    return clamped;
  }
  if (max) {
    const maxEnd = new Date(max);
    maxEnd.setHours(23, 59, 59, 999);
    if (date.getTime() > maxEnd.getTime()) {
      const clamped = new Date(max);
      clamped.setHours(date.getHours(), date.getMinutes(), 0, 0);
      if (clamped.getTime() > maxEnd.getTime()) return maxEnd;
      return clamped;
    }
  }
  return date;
}

// ---------------------------------------------------------------------------
// FloatingLabelDateTimePicker
// ---------------------------------------------------------------------------

const FloatingLabelDateTimePicker = forwardRef<
  HTMLInputElement,
  FloatingLabelDateTimePickerProps
>(
  (
    {
      value,
      onChange,
      setValue,
      onDateChange,
      id: idProp,
      label = "Data e hora",
      className,
      inputClassName,
      labelClassName,
      alwaysFloatingLabel = false,
      disabled,
      minDate,
      maxDate,
      showNowButton = true,
      showClearButton = true,
      disabledDates,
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
    const id = idProp ?? `datetime-${autoId}`;
    const errorId = `${id}-erro`;
    const hasError =
      error !== undefined && error !== null && error !== false && error !== "";
    const invalid = hasError || ariaInvalid === true || ariaInvalid === "true";
    const emit = (date: Date | null) => {
      const text = formatDateTime(date);
      (onChange ?? setValue)?.(text);
      onDateChange?.(date);
    };

    const parsed = useMemo(() => parseDateTime(value), [value]);
    const parsedMinDate = useMemo(() => parseLimit(minDate), [minDate]);
    const parsedMaxDate = useMemo(() => parseLimit(maxDate), [maxDate]);
    const displayValue = formatDateTime(parsed);

    // "Agora" (sem segundos) capturado na montagem e a cada abertura do popover.
    const [now, setNow] = useState(() => setSeconds(new Date(), 0));

    // Base para calendário/carrosséis: valor válido ou agora.
    const base = useMemo(
      () => (parsed && isValid(parsed) ? parsed : now),
      [parsed, now],
    );

    const [open, setOpen] = useState(false);
    const [month, setMonth] = useState<Date>(() => startOfDayDate(base));
    const [portalContainer, setPortalContainer] = useState<
      HTMLElement | undefined
    >(undefined);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useMergedRef(inputRef, ref);

    // Ao abrir (ou se a base mudar com o popover aberto), volta o calendário
    // para o mês do valor atual.
    useRenderSync([open, base], () => {
      if (open) setMonth(startOfDayDate(base));
    });

    const handleOpenChange = (next: boolean) => {
      if (next) {
        setNow(setSeconds(new Date(), 0));
        setPortalContainer(findPortalContainer(inputRef.current));
      }
      setOpen(next);
    };

    const openPopover = () => {
      if (!disabled) handleOpenChange(true);
    };

    const focusTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(focusTimerRef.current), []);

    const closeAndAdvance = () => {
      setOpen(false);
      focusTimerRef.current = setTimeout(() => jumpFocus(1));
    };

    const alterarHora = (h: number) => {
      const next = setSeconds(setHours(base, h), 0);
      emit(clampDate(next, parsedMinDate, parsedMaxDate));
    };

    const alterarMinuto = (m: number) => {
      const next = setSeconds(setMinutes(base, m), 0);
      emit(clampDate(next, parsedMinDate, parsedMaxDate));
    };

    const onSelecionarData = (dia?: Date) => {
      if (!dia) return;
      const next = new Date(dia);
      next.setHours(base.getHours(), base.getMinutes(), 0, 0);
      emit(clampDate(next, parsedMinDate, parsedMaxDate));
    };

    const definirAgora = () => {
      const now = setSeconds(new Date(), 0);
      emit(clampDate(now, parsedMinDate, parsedMaxDate));
    };

    const limpar = () => {
      emit(null);
    };

    const horaAtual = base.getHours();
    const minutoAtual = base.getMinutes();
    const [horaTexto, setHoraTexto] = useState(() =>
      String(horaAtual).padStart(2, "0"),
    );
    const [minutoTexto, setMinutoTexto] = useState(() =>
      String(minutoAtual).padStart(2, "0"),
    );
    const horaFocadaRef = useRef(false);
    const minutoFocadaRef = useRef(false);

    useEffect(() => {
      if (!horaFocadaRef.current)
        setHoraTexto(String(horaAtual).padStart(2, "0"));
    }, [horaAtual]);

    useEffect(() => {
      if (!minutoFocadaRef.current)
        setMinutoTexto(String(minutoAtual).padStart(2, "0"));
    }, [minutoAtual]);

    const filtrarTexto = (event: ChangeEvent<HTMLInputElement>) =>
      event.target.value.replace(/\D/g, "").slice(0, 2);

    const finalizarHora = () => {
      horaFocadaRef.current = false;
      const num = parseInt(horaTexto, 10);
      if (Number.isNaN(num)) {
        setHoraTexto(String(horaAtual).padStart(2, "0"));
        return;
      }
      const hora = Math.min(23, num);
      setHoraTexto(String(hora).padStart(2, "0"));
      if (hora !== horaAtual) alterarHora(hora);
    };

    const finalizarMinuto = () => {
      minutoFocadaRef.current = false;
      const num = parseInt(minutoTexto, 10);
      if (Number.isNaN(num)) {
        setMinutoTexto(String(minutoAtual).padStart(2, "0"));
        return;
      }
      const minuto = Math.min(59, num);
      setMinutoTexto(String(minuto).padStart(2, "0"));
      if (minuto !== minutoAtual) alterarMinuto(minuto);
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

    const labelString = labelText(label, "data e hora");

    return (
      <FloatingField className={className}>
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
            "peer cursor-pointer truncate rounded-md border pr-8 transition-all duration-200 focus:outline-none",
            "focus:ring-2 focus:ring-primary focus:border-primary",
            "aria-invalid:border-destructive aria-invalid:focus:ring-destructive/40",
            inputClassName,
          )}
        />

        <FloatingLabel
          htmlFor={id}
          data-has-value={true}
          data-always-floating={alwaysFloatingLabel ? true : undefined}
          className={labelClassName}
        >
          {label}
        </FloatingLabel>

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            render={
              <Button
                id={`${id}-datetime-picker`}
                type="button"
                variant="ghost"
                aria-label={`Selecionar ${labelString}`}
                disabled={disabled}
                // O próprio campo abre o popover (clique, Enter ou ↓).
                tabIndex={-1}
                className="absolute top-1/2 right-2 size-6 -translate-y-1/2"
              >
                <CalendarDays aria-hidden className="size-3.5" />
              </Button>
            }
          />

          <PopoverContent
            className="w-auto max-w-[calc(100vw-1rem)] overflow-hidden p-0"
            container={portalContainer}
            align="end"
            alignOffset={-8}
            sideOffset={10}
            aria-label={`Selecionar ${labelString}`}
            finalFocus={inputRef}
          >
            <div className="flex flex-col sm:flex-row sm:items-stretch">
              <Calendar
                className="[--cell-size:--spacing(8)]"
                mode="single"
                selected={parsed ?? undefined}
                month={month}
                onMonthChange={setMonth}
                onSelect={onSelecionarData}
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
              <div
                role="group"
                aria-labelledby={`${id}-horario`}
                className="flex flex-col gap-2 border-t border-border p-3 sm:border-t-0 sm:border-l"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    id={`${id}-horario`}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Horário
                  </span>
                  {showNowButton ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={definirAgora}
                    >
                      Agora
                    </Button>
                  ) : null}
                </div>
                <div className="flex items-center gap-1.5">
                  <CarrosselTempo
                    valor={horaAtual}
                    max={23}
                    ariaLabel="Hora"
                    unidade="horas"
                    onChange={alterarHora}
                  />
                  <span className="text-xl font-semibold text-muted-foreground">
                    :
                  </span>
                  <CarrosselTempo
                    valor={minutoAtual}
                    max={59}
                    ariaLabel="Minutos"
                    unidade="minutos"
                    onChange={alterarMinuto}
                  />
                </div>
                <div className="flex items-center justify-center gap-1.5 border-t pt-2">
                  <Input
                    aria-label="Hora (digitação)"
                    inputMode="numeric"
                    maxLength={2}
                    value={horaTexto}
                    onFocus={() => {
                      horaFocadaRef.current = true;
                    }}
                    onBlur={finalizarHora}
                    onChange={(event) => setHoraTexto(filtrarTexto(event))}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    className="h-9 w-16 text-center tabular-nums"
                  />
                  <span className="text-lg font-semibold text-muted-foreground">
                    :
                  </span>
                  <Input
                    aria-label="Minutos (digitação)"
                    inputMode="numeric"
                    maxLength={2}
                    value={minutoTexto}
                    onFocus={() => {
                      minutoFocadaRef.current = true;
                    }}
                    onBlur={finalizarMinuto}
                    onChange={(event) => setMinutoTexto(filtrarTexto(event))}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    className="h-9 w-16 text-center tabular-nums"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 border-t pt-2">
                  {showClearButton ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={limpar}
                      disabled={!parsed}
                    >
                      Limpar
                    </Button>
                  ) : null}
                  <Button type="button" size="sm" onClick={closeAndAdvance}>
                    Concluir
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        </div>
        <FieldErrorMessage id={errorId}>{hasError ? error : null}</FieldErrorMessage>
      </FloatingField>
    );
  },
);

FloatingLabelDateTimePicker.displayName = "FloatingLabelDateTimePicker";

export type { DateTimeInput, FloatingLabelDateTimePickerProps };
export { CarrosselTempo, DATETIME_FORMAT, FloatingLabelDateTimePicker };
