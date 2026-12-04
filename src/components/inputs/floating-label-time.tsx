import React, { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { Clock, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "cn";
import { jumpFocus } from "@/utils/focusHelper";
import { findPortalContainer } from "@/utils/portalContainer";
import { FloatingField, FloatingLabel } from "./floating-field";
import { getFloatingPlaceholderClass } from "./floating-field.styles";
import { FieldErrorMessage, SrOnly } from "./date-picker-shared";
import {
  joinIds,
  labelText,
  useMergedRef,
} from "./date-picker-utils";
import { CarrosselTempo } from "./time-carousel";
import { RelogioTempo, type RelogioModo } from "./time-clock";
import {
  createGrid,
  createRange,
  firstValid,
  formatTime,
  isHourEnabled,
  isMinuteEnabled,
  isSecondEnabled,
  nearestValid,
  parseTimeText,
  parseTimeValue,
  type TimeValue,
} from "./time-utils";

type TimePickerVariant = "wheel" | "clock" | "both";

type FloatingLabelTimePickerProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "defaultValue"
> & {
  /** "HH:mm" | "HH:mm:ss" | Date | null. Sem `value`, o campo guarda o valor sozinho. */
  value?: string | Date | null;
  /** Emite "HH:mm" (ou "HH:mm:ss" com `showSeconds`). String vazia ao limpar. */
  onChange?: (value: string) => void;
  /** Alias legado (`setValue`). Usado se `onChange` não for informado. */
  setValue?: (value: string) => void;
  /** Emite o horário como objeto, ou `null` ao limpar. */
  onTimeChange?: (time: TimeValue | null) => void;
  id?: string;
  label?: React.ReactNode;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  /** Mostra e emite os segundos. Padrão `false`. */
  showSeconds?: boolean;
  /** `wheel`: carrossel. `clock`: relógio analógico. `both`: os dois lado a lado. */
  variant?: TimePickerVariant;
  /** Passo dos minutos (ex.: 5 → 00, 05, 10...). Padrão 1. */
  minuteStep?: number;
  /** Passo dos segundos. Padrão 1. */
  secondStep?: number;
  /** Menor horário permitido ("HH:mm" ou "HH:mm:ss"), inclusivo. */
  minTime?: string;
  /** Maior horário permitido ("HH:mm" ou "HH:mm:ss"), inclusivo. */
  maxTime?: string;
  showNowButton?: boolean;
  showClearButton?: boolean;
  /** A escolha no popover fica em rascunho até "OK". "Cancelar" ou fechar descarta. */
  requireConfirm?: boolean;
  /**
   * Mensagem de erro externa (ex.: validação do formulário). Marca o campo com
   * `aria-invalid` e é ligada por `aria-describedby`.
   */
  error?: React.ReactNode;
};

const ROTULO_PARTE: Record<RelogioModo, string> = {
  hora: "Hora",
  minuto: "Minutos",
  segundo: "Segundos",
};

// ---------------------------------------------------------------------------
// Campo numérico de 2 dígitos (modo teclado do relógio)
// ---------------------------------------------------------------------------

type CampoParteProps = {
  valor: number;
  max: number;
  ariaLabel: string;
  onCommit: (valor: number) => void;
};

const CampoParte = ({ valor, max, ariaLabel, onCommit }: CampoParteProps) => {
  const [texto, setTexto] = useState<string | null>(null);
  const exibido = texto ?? String(valor).padStart(2, "0");

  const confirmar = () => {
    if (texto === null) return;
    const num = parseInt(texto, 10);
    setTexto(null);
    if (Number.isNaN(num)) return;
    const novo = Math.min(max, num);
    if (novo !== valor) onCommit(novo);
  };

  return (
    <Input
      aria-label={ariaLabel}
      inputMode="numeric"
      maxLength={2}
      value={exibido}
      onFocus={(event) => {
        setTexto(String(valor).padStart(2, "0"));
        event.currentTarget.select();
      }}
      onBlur={confirmar}
      onChange={(event) =>
        setTexto(event.target.value.replace(/\D/g, "").slice(0, 2))
      }
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
      className="h-16 w-20 text-center text-3xl tabular-nums md:text-3xl"
    />
  );
};

// ---------------------------------------------------------------------------
// FloatingLabelTimePicker
// ---------------------------------------------------------------------------

const FloatingLabelTimePicker = forwardRef<
  HTMLInputElement,
  FloatingLabelTimePickerProps
>(
  (
    {
      value,
      onChange,
      setValue,
      onTimeChange,
      id: idProp,
      label = "Horário",
      className,
      inputClassName,
      labelClassName,
      alwaysFloatingLabel = false,
      showSeconds = false,
      variant = "wheel",
      minuteStep,
      secondStep,
      minTime,
      maxTime,
      showNowButton = true,
      showClearButton = true,
      requireConfirm = false,
      disabled,
      readOnly,
      required,
      placeholder,
      onFocus,
      onBlur,
      onKeyDown,
      error,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? `time-${autoId}`;
    const hintId = `${id}-formato`;
    const errorId = `${id}-erro`;
    const formatoTexto = showSeconds ? "HH:mm:ss" : "HH:mm";
    /** Mensagem da última digitação: erro (texto inválido) ou aviso (ajustado). */
    const [avisoDigitacao, setAvisoDigitacao] = useState<{
      tipo: "erro" | "ajuste";
      texto: string;
    } | null>(null);
    const controlado = value !== undefined;
    const [interno, setInterno] = useState<TimeValue | null>(null);
    const atual = useMemo(
      () => (controlado ? parseTimeValue(value) : interno),
      [controlado, value, interno],
    );

    const grid = useMemo(
      () => createGrid(minuteStep, secondStep, showSeconds),
      [minuteStep, secondStep, showSeconds],
    );
    const range = useMemo(
      () => createRange(minTime, maxTime),
      [minTime, maxTime],
    );

    const displayValue = formatTime(atual, showSeconds);

    const emit = (time: TimeValue | null) => {
      const normalizado = time
        ? { ...time, segundo: showSeconds ? time.segundo : 0 }
        : null;
      const texto = formatTime(normalizado, showSeconds);
      if (texto === displayValue) return;
      if (!controlado) setInterno(normalizado);
      (onChange ?? setValue)?.(texto);
      onTimeChange?.(normalizado);
    };

    // ---- Campo digitável ---------------------------------------------------

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useMergedRef(inputRef, ref);
    const [texto, setTexto] = useState<string | null>(null);
    const textoExibido = texto ?? displayValue;

    /** Lê o texto digitado e emite. Retorna o texto final do campo. */
    const confirmarTexto = (): string => {
      if (texto === null) return displayValue;
      if (!texto.trim()) {
        setAvisoDigitacao(null);
        emit(null);
        return "";
      }
      if (texto === displayValue) return displayValue;
      const lido = parseTimeText(texto);
      if (!lido) {
        setAvisoDigitacao({
          tipo: "erro",
          texto: `Horário inválido "${texto}". Use o formato ${formatoTexto}.`,
        });
        return displayValue;
      }
      const digitado = { ...lido, segundo: showSeconds ? lido.segundo : 0 };
      const valido = nearestValid(grid, range, digitado);
      if (!valido) {
        setAvisoDigitacao({
          tipo: "erro",
          texto: "Nenhum horário disponível no intervalo permitido.",
        });
        return displayValue;
      }
      const final = formatTime(valido, showSeconds);
      setAvisoDigitacao(
        final !== formatTime(digitado, showSeconds)
          ? { tipo: "ajuste", texto: `Horário ajustado para ${final}.` }
          : null,
      );
      emit(valido);
      return final;
    };

    const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      confirmarTexto();
      setTexto(null);
      onBlur?.(event);
    };

    const handleInputFocus = (event: React.FocusEvent<HTMLInputElement>) => {
      if (!readOnly) setTexto(displayValue);
      onFocus?.(event);
    };

    // ---- Popover -----------------------------------------------------------

    const [open, setOpen] = useState(false);
    const [portalContainer, setPortalContainer] = useState<
      HTMLElement | undefined
    >(undefined);
    const [rascunho, setRascunho] = useState<TimeValue | null>(null);
    const [now, setNow] = useState<TimeValue>(() => agora(showSeconds));
    const [ponteiro, setPonteiro] = useState<RelogioModo>("hora");
    const [digitando, setDigitando] = useState(false);

    const selecionado = requireConfirm ? rascunho : atual;
    const base: TimeValue =
      selecionado ??
      nearestValid(grid, range, now) ??
      firstValid(grid, range) ??
      now;

    const handleOpenChange = (next: boolean) => {
      if (next) {
        if (disabled || readOnly) return;
        setNow(agora(showSeconds));
        setRascunho(atual);
        setPonteiro("hora");
        setDigitando(false);
        setPortalContainer(findPortalContainer(inputRef.current));
      }
      setOpen(next);
    };

    const aplicar = (time: TimeValue | null) => {
      if (requireConfirm) setRascunho(time);
      else emit(time);
    };

    const alterarParte = (parte: RelogioModo, valor: number) => {
      const candidato: TimeValue = {
        hora: parte === "hora" ? valor : base.hora,
        minuto: parte === "minuto" ? valor : base.minuto,
        segundo: showSeconds ? (parte === "segundo" ? valor : base.segundo) : 0,
      };
      aplicar(nearestValid(grid, range, candidato) ?? candidato);
    };

    // Usados pelo carrossel. No `both`, o relógio passa a mostrar a parte que
    // o usuário mudou no carrossel.
    const alterarPeloCarrossel = (parte: RelogioModo, valor: number) => {
      setPonteiro(parte);
      alterarParte(parte, valor);
    };
    const alterarHora = (h: number) => alterarPeloCarrossel("hora", h);
    const alterarMinuto = (m: number) => alterarPeloCarrossel("minuto", m);
    const alterarSegundo = (s: number) => alterarPeloCarrossel("segundo", s);

    const definirAgora = () => {
      const valido = nearestValid(grid, range, agora(showSeconds));
      if (valido) aplicar(valido);
    };

    const limpar = () => aplicar(null);

    const focusTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(focusTimerRef.current), []);

    /** Fecha o popover e passa o foco para o próximo campo (a partir do input). */
    const fecharEAvancar = () => {
      setOpen(false);
      focusTimerRef.current = setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
        jumpFocus(1);
      });
    };

    const confirmar = () => {
      if (requireConfirm) emit(rascunho);
      fecharEAvancar();
    };

    const cancelar = () => {
      setOpen(false);
      inputRef.current?.focus();
    };

    const avancarPonteiro = () => {
      if (ponteiro === "hora") setPonteiro("minuto");
      else if (ponteiro === "minuto" && showSeconds) setPonteiro("segundo");
    };

    const horaHabilitada = (h: number) => isHourEnabled(grid, range, h);
    const minutoHabilitado = (m: number) =>
      isMinuteEnabled(grid, range, base.hora, m);
    const segundoHabilitado = (s: number) =>
      isSecondEnabled(range, base.hora, base.minuto, s);

    const horas = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);

    const handleInputKeyDown = (
      event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
      if (event.key === "Enter" && texto !== null && texto !== displayValue) {
        // Confirma a digitação sem sair do campo se o texto for inválido.
        event.preventDefault();
        const final = confirmarTexto();
        setTexto(final);
        if (parseTimeText(texto) || !texto.trim())
          focusTimerRef.current = setTimeout(() => jumpFocus(1));
      } else if (event.key === "Enter") {
        event.preventDefault();
        setTexto(confirmarTexto());
        focusTimerRef.current = setTimeout(() => jumpFocus(1));
      } else if (event.key === "Escape" && texto !== null) {
        setTexto(displayValue);
      } else if (event.key === "ArrowDown" && !readOnly) {
        event.preventDefault();
        setTexto(confirmarTexto());
        handleOpenChange(true);
      }
      onKeyDown?.(event);
    };

    // ---- Partes do popover -------------------------------------------------

    const carrossel = (
      <div className="flex items-center gap-1.5">
        <CarrosselTempo
          valor={base.hora}
          valores={horas}
          ariaLabel="Hora"
          unidade="horas"
          onChange={alterarHora}
          isDisabled={(h) => !horaHabilitada(h)}
        />
        <span className="text-xl font-semibold text-muted-foreground">:</span>
        <CarrosselTempo
          valor={base.minuto}
          valores={grid.minutos}
          ariaLabel="Minutos"
          unidade="minutos"
          onChange={alterarMinuto}
          isDisabled={(m) => !minutoHabilitado(m)}
        />
        {showSeconds ? (
          <>
            <span className="text-xl font-semibold text-muted-foreground">
              :
            </span>
            <CarrosselTempo
              valor={base.segundo}
              valores={grid.segundos}
              ariaLabel="Segundos"
              unidade="segundos"
              onChange={alterarSegundo}
              isDisabled={(s) => !segundoHabilitado(s)}
            />
          </>
        ) : null}
      </div>
    );

    const partes: RelogioModo[] = showSeconds
      ? ["hora", "minuto", "segundo"]
      : ["hora", "minuto"];
    const valorParte = (parte: RelogioModo) =>
      parte === "hora"
        ? base.hora
        : parte === "minuto"
          ? base.minuto
          : base.segundo;

    const cabecalhoRelogio = (
      <div className="flex items-center justify-center gap-1.5">
        {partes.map((parte, i) => (
          <React.Fragment key={parte}>
            {i > 0 ? (
              <span className="text-3xl font-medium text-muted-foreground">
                :
              </span>
            ) : null}
            {digitando ? (
              <CampoParte
                valor={valorParte(parte)}
                max={parte === "hora" ? 23 : 59}
                ariaLabel={`${ROTULO_PARTE[parte]} (digitação)`}
                onCommit={(v) => alterarParte(parte, v)}
              />
            ) : (
              <button
                type="button"
                aria-pressed={ponteiro === parte}
                aria-label={`Editar ${ROTULO_PARTE[parte].toLowerCase()}`}
                onClick={() => setPonteiro(parte)}
                className={cn(
                  "flex h-16 w-20 items-center justify-center rounded-md text-4xl tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  ponteiro === parte
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-foreground hover:bg-muted/70",
                )}
              >
                {String(valorParte(parte)).padStart(2, "0")}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>
    );

    const valoresPonteiro =
      ponteiro === "hora"
        ? horas
        : ponteiro === "minuto"
          ? grid.minutos
          : grid.segundos;
    const habilitadoPonteiro =
      ponteiro === "hora"
        ? horaHabilitada
        : ponteiro === "minuto"
          ? minutoHabilitado
          : segundoHabilitado;

    const relogio = (
      <div className="flex flex-col items-center gap-3">
        {cabecalhoRelogio}
        {digitando ? null : (
          <RelogioTempo
            modo={ponteiro}
            valor={valorParte(ponteiro)}
            valores={valoresPonteiro}
            onChange={(v) => alterarParte(ponteiro, v)}
            onCommit={avancarPonteiro}
            isDisabled={(v) => !habilitadoPonteiro(v)}
            ariaLabel={ROTULO_PARTE[ponteiro]}
          />
        )}
      </div>
    );

    const mostrarRelogio = variant === "clock" || variant === "both";
    const mostrarCarrossel = variant === "wheel" || variant === "both";

    const floatingPlaceholder = alwaysFloatingLabel || Boolean(placeholder);
    const hasExternalError =
      error !== undefined && error !== null && error !== false && error !== "";
    const erroDigitacao = avisoDigitacao?.tipo === "erro";
    const invalid =
      hasExternalError ||
      erroDigitacao ||
      ariaInvalid === true ||
      ariaInvalid === "true";
    const mensagem = hasExternalError ? error : avisoDigitacao?.texto;
    const labelString = labelText(label, "horário");

    return (
      <FloatingField className={className}>
        <div className="relative">
        <Input
          {...rest}
          id={id}
          ref={setInputRef}
          autoComplete="off"
          inputMode="numeric"
          value={textoExibido}
          placeholder={placeholder ?? (showSeconds ? "--:--:--" : "--:--")}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onChange={(event) => {
            if (avisoDigitacao) setAvisoDigitacao(null);
            setTexto(event.target.value.replace(/[^\d:hms. ]/gi, "").slice(0, 10));
          }}
          onKeyDown={handleInputKeyDown}
          aria-haspopup="dialog"
          aria-invalid={invalid || undefined}
          aria-describedby={joinIds(
            ariaDescribedBy,
            hintId,
            mensagem ? errorId : undefined,
          )}
          className={cn(
            "peer truncate rounded-md border pr-8 tabular-nums transition-all duration-200 focus:outline-none",
            "focus:ring-2 focus:ring-primary focus:border-primary",
            "aria-invalid:border-destructive aria-invalid:focus:ring-destructive/40",
            getFloatingPlaceholderClass(Boolean(label), floatingPlaceholder),
            inputClassName,
          )}
        />

        <FloatingLabel
          htmlFor={id}
          required={required}
          data-has-value={Boolean(textoExibido)}
          data-always-floating={
            alwaysFloatingLabel || placeholder ? true : undefined
          }
          className={labelClassName}
        >
          {label}
        </FloatingLabel>

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            render={
              <Button
                id={`${id}-time-picker`}
                type="button"
                variant="ghost"
                aria-label={`Selecionar ${labelString}`}
                disabled={disabled || readOnly}
                // Com valor, o Tab e o jumpFocus pulam o botão e vão ao próximo campo.
                tabIndex={!displayValue ? undefined : -1}
                className="absolute top-1/2 right-2 size-6 -translate-y-1/2"
              >
                <Clock aria-hidden className="size-3.5" />
              </Button>
            }
          />

          <PopoverContent
            className="w-auto max-w-[calc(100vw-1rem)] overflow-hidden p-0"
            container={portalContainer}
            align="end"
            alignOffset={-8}
            sideOffset={10}
            aria-label={`Selecionar horário: ${labelString}`}
            finalFocus={inputRef}
          >
            <div className="flex flex-col gap-3 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Selecionar horário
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

              <div
                className={cn(
                  "flex flex-col items-center gap-4",
                  variant === "both" && "sm:flex-row sm:items-start",
                )}
              >
                {mostrarRelogio ? relogio : null}
                {mostrarCarrossel ? (
                  <div
                    className={cn(
                      variant === "both" &&
                        "border-t border-border pt-3 sm:self-center sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4",
                    )}
                  >
                    {carrossel}
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2 border-t pt-2">
                {variant === "clock" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={
                      digitando ? "Mostrar relógio" : "Digitar horário"
                    }
                    aria-pressed={digitando}
                    onClick={() => setDigitando((v) => !v)}
                  >
                    {digitando ? <Clock aria-hidden /> : <Keyboard aria-hidden />}
                  </Button>
                ) : null}
                <div className="ml-auto flex items-center gap-2">
                  {showClearButton ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={limpar}
                      disabled={!selecionado}
                    >
                      Limpar
                    </Button>
                  ) : null}
                  {requireConfirm ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={cancelar}
                      >
                        Cancelar
                      </Button>
                      <Button type="button" size="sm" onClick={confirmar}>
                        OK
                      </Button>
                    </>
                  ) : (
                    <Button type="button" size="sm" onClick={confirmar}>
                      Concluir
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        </div>
        <SrOnly id={hintId}>
          Digite no formato {formatoTexto} ou use ↓ para abrir o seletor.
        </SrOnly>
        <FieldErrorMessage
          id={errorId}
          className={cn(!invalid && "text-muted-foreground")}
        >
          {mensagem}
        </FieldErrorMessage>
      </FloatingField>
    );
  },
);

FloatingLabelTimePicker.displayName = "FloatingLabelTimePicker";

/** Hora atual. Sem segundos, corta os segundos (não arredonda o minuto). */
function agora(comSegundos: boolean): TimeValue {
  const d = new Date();
  return {
    hora: d.getHours(),
    minuto: d.getMinutes(),
    segundo: comSegundos ? d.getSeconds() : 0,
  };
}

export type { FloatingLabelTimePickerProps, TimePickerVariant, TimeValue };
export { FloatingLabelTimePicker };
