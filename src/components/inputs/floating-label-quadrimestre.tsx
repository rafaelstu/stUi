import React, { forwardRef, useId, useMemo, useRef, useState } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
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
import { FieldErrorMessage } from "./date-picker-shared";
import {
  joinIds,
  labelText,
  useMergedRef,
  usePeriodGridNavigation,
} from "./date-picker-utils";

export type QuadrimestreOption = {
  ano: number;
  quadrimestre: 1 | 2 | 3;
};

export type QuadrimestreValue = string | QuadrimestreOption | null | undefined;

type FloatingLabelQuadrimestreProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "readOnly"
> & {
  value?: QuadrimestreValue;
  onChange?: (value: string) => void;
  id?: string;
  label?: React.ReactNode;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  quadrimestres?: QuadrimestreOption[];
  minDate?: Date | null;
  maxDate?: Date | null;
  /** Valor inicial quando o campo não é controlado (sem `value`). */
  defaultQuadrimestre?: QuadrimestreValue;
  /** Mensagem de erro externa; marca o campo com `aria-invalid`. */
  error?: React.ReactNode;
};

function parseQuadrimestreValue(
  value: QuadrimestreValue,
): QuadrimestreOption | null {
  if (!value) return null;

  if (typeof value === "object") {
    const ano = Number(value.ano);
    const quadrimestre = Number(value.quadrimestre);
    if (!Number.isInteger(ano) || quadrimestre < 1 || quadrimestre > 3) {
      return null;
    }
    return { ano, quadrimestre: quadrimestre as 1 | 2 | 3 };
  }

  const match = String(value)
    .trim()
    .match(/^(\d{4})\/Q([1-3])$/);
  if (!match) return null;
  return { ano: Number(match[1]), quadrimestre: Number(match[2]) as 1 | 2 | 3 };
}

function formatQuadrimestre(option: QuadrimestreOption | null): string {
  if (!option) return "";
  return `${option.ano}/Q${option.quadrimestre}`;
}

function quadrimestreIndex(option: QuadrimestreOption): number {
  return option.ano * 3 + (option.quadrimestre - 1);
}

type QuadrimestrePickerProps = {
  selected: QuadrimestreOption | null;
  allowedSet: Set<number> | null;
  minIndex: number | null;
  maxIndex: number | null;
  onSelect: (option: QuadrimestreOption) => void;
};

const QUADRIMESTRES = [1, 2, 3] as const;

const ROTULO_QUADRIMESTRE: Record<1 | 2 | 3, string> = {
  1: "1º quadrimestre (janeiro a abril)",
  2: "2º quadrimestre (maio a agosto)",
  3: "3º quadrimestre (setembro a dezembro)",
};

/**
 * Grade de quadrimestres de um ano. Teclado no padrão de grade do APG:
 * ←/→ quadrimestre anterior/seguinte (atravessando anos), PageUp/PageDown
 * ano anterior/seguinte, Home/End primeiro/último do ano, Enter/Espaço escolhem.
 */
function QuadrimestrePicker({
  selected,
  allowedSet,
  minIndex,
  maxIndex,
  onSelect,
}: QuadrimestrePickerProps) {
  const headingId = useId();
  const [focusIndex, setFocusIndex] = useState(() =>
    selected
      ? quadrimestreIndex(selected)
      : new Date().getFullYear() * 3 + Math.floor(new Date().getMonth() / 4),
  );
  const viewYear = Math.floor(focusIndex / 3);
  const { containerRef, onKeyDown } = usePeriodGridNavigation({
    focusIndex,
    setFocusIndex,
    perYear: 3,
    columns: 3,
    minIndex,
    maxIndex,
  });

  const isOptionDisabled = (index: number): boolean => {
    if (allowedSet && !allowedSet.has(index)) return true;
    if (minIndex !== null && index < minIndex) return true;
    if (maxIndex !== null && index > maxIndex) return true;
    return false;
  };

  const changeYear = (delta: number) => {
    let next = focusIndex + delta * 3;
    if (minIndex !== null && next < minIndex) next = minIndex;
    if (maxIndex !== null && next > maxIndex) next = maxIndex;
    setFocusIndex(next);
  };

  return (
    <div className="w-75 p-2">
      <div className="flex items-center justify-between border-b px-2 py-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Ano anterior"
          className="h-8 w-8"
          disabled={Boolean(
            minIndex !== null && (viewYear - 1) * 3 + 2 < minIndex,
          )}
          onClick={() => changeYear(-1)}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </Button>
        <p
          id={headingId}
          aria-live="polite"
          className="mx-auto select-none text-lg font-medium"
        >
          {viewYear}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Próximo ano"
          className="h-8 w-8"
          disabled={Boolean(maxIndex !== null && (viewYear + 1) * 3 > maxIndex)}
          onClick={() => changeYear(1)}
        >
          <ChevronRight aria-hidden className="size-4" />
        </Button>
      </div>
      <div
        ref={containerRef}
        role="grid"
        aria-labelledby={headingId}
        className="p-2"
      >
        <div role="row" className="grid grid-cols-3 gap-2">
          {QUADRIMESTRES.map((quadrimestre) => {
            const index = viewYear * 3 + (quadrimestre - 1);
            const isSelected =
              selected?.ano === viewYear &&
              selected?.quadrimestre === quadrimestre;
            const isDisabled = isOptionDisabled(index);
            return (
              <div role="gridcell" aria-selected={isSelected} key={quadrimestre}>
                <Button
                  type="button"
                  variant={isSelected ? "default" : "ghost"}
                  data-period-index={index}
                  tabIndex={index === focusIndex ? 0 : -1}
                  aria-disabled={isDisabled || undefined}
                  aria-label={`${ROTULO_QUADRIMESTRE[quadrimestre]} de ${viewYear}`}
                  className={cn(
                    "h-10 w-full",
                    isDisabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
                  )}
                  onFocus={() => setFocusIndex(index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  onClick={() => {
                    if (!isDisabled) onSelect({ ano: viewYear, quadrimestre });
                  }}
                >
                  <span aria-hidden>Q{quadrimestre}</span>
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const FloatingLabelQuadrimestre = forwardRef<
  HTMLInputElement,
  FloatingLabelQuadrimestreProps
>(
  (
    {
      value,
      onChange,
      id: idProp,
      label = "Quadrimestre",
      className,
      inputClassName,
      labelClassName,
      alwaysFloatingLabel = false,
      quadrimestres,
      minDate,
      maxDate,
      disabled,
      defaultQuadrimestre,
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
    const id = idProp ?? `quadrimestre-${autoId}`;
    const errorId = `${id}-erro`;
    const hasError =
      error !== undefined && error !== null && error !== false && error !== "";
    const invalid = hasError || ariaInvalid === true || ariaInvalid === "true";
    const [open, setOpen] = useState(false);
    const [portalContainer, setPortalContainer] = useState<
      HTMLElement | undefined
    >(undefined);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useMergedRef(inputRef, ref);

    // Sem `value`, o campo guarda a escolha sozinho (antes não exibia nada).
    const isControlled = value !== undefined;
    const [internal, setInternal] = useState<QuadrimestreOption | null>(() =>
      parseQuadrimestreValue(defaultQuadrimestre),
    );
    const parsedValue = useMemo(() => parseQuadrimestreValue(value), [value]);
    const selected = isControlled ? parsedValue : internal;
    const displayValue = formatQuadrimestre(selected);

    const allowedSet = useMemo(() => {
      if (!quadrimestres) return null;
      return new Set(quadrimestres.map(quadrimestreIndex));
    }, [quadrimestres]);

    const toIndex = (date: Date | null | undefined): number | null => {
      if (!date || Number.isNaN(date.getTime())) return null;
      return date.getFullYear() * 3 + Math.floor(date.getMonth() / 4);
    };
    const minIndex = toIndex(minDate);
    const maxIndex = toIndex(maxDate);

    const handleOpenChange = (next: boolean) => {
      if (next) {
        setPortalContainer(findPortalContainer(inputRef.current));
      }
      setOpen(next);
    };

    const openPopover = () => {
      if (!disabled) handleOpenChange(true);
    };

    const handleSelect = (option: QuadrimestreOption) => {
      if (!isControlled) setInternal(option);
      onChange?.(formatQuadrimestre(option));
      setOpen(false);
      setTimeout(() => jumpFocus(1));
    };

    const handleInputClick = (event: React.MouseEvent<HTMLInputElement>) => {
      if (open) setOpen(false);
      else openPopover();
      onClick?.(event);
    };

    const handleInputKeyDown = (
      event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
      if (event.key === "Enter" || event.key === "ArrowDown") {
        event.preventDefault();
        if (open) setOpen(false);
        else openPopover();
      }
      onKeyDown?.(event);
    };

    const labelString = labelText(label, "quadrimestre");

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
            "peer cursor-pointer border rounded-md pr-8 transition-all duration-200 focus:outline-none truncate",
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
                id={`${id}-quadrimestre-picker`}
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
            className="w-auto overflow-hidden p-0"
            container={portalContainer}
            align="end"
            alignOffset={-8}
            sideOffset={10}
            aria-label={`Escolher ${labelString}`}
            finalFocus={inputRef}
          >
            <QuadrimestrePicker
              selected={selected}
              allowedSet={allowedSet}
              minIndex={minIndex}
              maxIndex={maxIndex}
              onSelect={handleSelect}
            />
          </PopoverContent>
        </Popover>
        </div>
        <FieldErrorMessage id={errorId}>{hasError ? error : null}</FieldErrorMessage>
      </FloatingField>
    );
  },
);

FloatingLabelQuadrimestre.displayName = "FloatingLabelQuadrimestre";

export type { FloatingLabelQuadrimestreProps };
export { FloatingLabelQuadrimestre };
