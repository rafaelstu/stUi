import React, { useState, useRef, useLayoutEffect } from "react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import {
  FloatingField,
  FloatingFieldWithMessages,
  FloatingLabel,
  floatingFieldActionAttr,
  jumpFocusPastField,
  useFloatingFieldA11y,
  type FloatingFieldMessageProps,
  type FloatingLabelProps,
} from "./floating-field";
import {
  floatingInvalidClasses,
  getFloatingLabelOffsetClass,
  getFloatingPlaceholderClass,
} from "./floating-field.styles";
import { useRenderSync } from "@/hooks/useRenderSync";

type FloatingInputChangeEvent = { target: { name?: string; value: string } };

type FloatingInputProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "onChange" | "value"
> & {
  value?: string | number | null;
  mode?: "numeric" | "alpha" | "alphanumeric";
  onChange?: (e: FloatingInputChangeEvent) => void;
  mask?: (val: string) => string;
  transform?: (val: string) => string;
  uppercase?: boolean;
  /**
   * Ao pressionar Enter, move o foco para o próximo campo do formulário.
   * Padrão: `true` (comportamento histórico).
   */
  jumpFocusOnEnter?: boolean;
};

const formatExternalValue = (
  value: FloatingInputProps["value"],
  mask: FloatingInputProps["mask"],
  uppercase: boolean,
) => {
  let processed = value ?? "";
  if (uppercase) processed = String(processed).toUpperCase();
  const masked =
    typeof mask === "function" ? mask(String(processed)) : processed;
  return String(masked);
};

const sanitizeByMode = (
  val: string,
  mode: FloatingInputProps["mode"],
): string => {
  if (mode === "numeric") return String(val).replace(/\D+/g, "");
  if (mode === "alpha")
    return String(val).replace(
      /[^a-zA-ZàáâãäåèéêëìíîïòóôõöùúûüýÿçñÀÁÂÃÄÅÈÉÊËÌÍÎÏÒÓÔÕÖÙÚÛÜÝŸÇÑ\s]+/g,
      "",
    );
  if (mode === "alphanumeric")
    return String(val).replace(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ\s]+/g, "");
  return val;
};

const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  (
    {
      value,
      defaultValue,
      className,
      mode,
      onChange,
      name,
      mask,
      transform,
      uppercase = true,
      jumpFocusOnEnter = true,
      ...props
    },
    ref,
  ) => {
    // `value` controla o campo; sem ele, `defaultValue` só define o inicial
    // (o input interno é sempre controlado, então os dois não são repassados).
    const [internalValue, setInternalValue] = useState(() =>
      formatExternalValue(
        value !== undefined
          ? value
          : (defaultValue as FloatingInputProps["value"]),
        mask,
        uppercase,
      ),
    );
    const inputRef = useRef<HTMLInputElement>(null);
    const cursorRef = useRef<number | null>(null);

    React.useImperativeHandle(ref, () => inputRef.current!);

    useRenderSync([value, mask, uppercase], () => {
      if (value === undefined) return;
      setInternalValue(formatExternalValue(value, mask, uppercase));
    });

    useLayoutEffect(() => {
      if (cursorRef.current !== null && inputRef.current) {
        try {
          const el = inputRef.current;
          if (
            typeof el.setSelectionRange === "function" &&
            el.type !== "number" &&
            document.activeElement === el
          ) {
            el.setSelectionRange(cursorRef.current, cursorRef.current);
          }
        } catch {
          // Alguns tipos de input (email, etc.) não suportam seleção.
        } finally {
          cursorRef.current = null;
        }
      }
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const cursorStart = e.target.selectionStart ?? 0;
      const rawVal = e.target.value;

      const cleaned = sanitizeByMode(rawVal, mode);
      const transformed = uppercase
        ? String(cleaned).toUpperCase()
        : typeof transform === "function"
          ? transform(cleaned)
          : cleaned;

      const masked =
        typeof mask === "function" ? mask(transformed) : transformed;

      if (typeof mask === "function") {
        let digits = 0;
        for (let i = 0; i < cursorStart && i < rawVal.length; i++) {
          if (/\d/.test(rawVal[i])) digits++;
        }
        let pos = 0;
        let found = 0;
        for (pos = 0; pos <= masked.length; pos++) {
          if (found === digits) break;
          if (pos < masked.length && /\d/.test(masked[pos])) found++;
        }
        cursorRef.current = pos;
      } else {
        // Caracteres removidos pelo `mode` antes do cursor deslocam a posição.
        const removedBeforeCursor =
          cursorStart -
          sanitizeByMode(rawVal.slice(0, cursorStart), mode).length;
        cursorRef.current = Math.max(
          0,
          Math.min(masked.length, cursorStart - removedBeforeCursor),
        );
      }

      setInternalValue(masked);
      onChange?.({ target: { name, value: transformed } });
    };

    return (
      <Input
        autoComplete="off"
        placeholder=""
        inputMode={mode === "numeric" ? "numeric" : undefined}
        name={name}
        value={internalValue}
        onChange={handleChange}
        {...(props as React.ComponentPropsWithoutRef<"input">)}
        onKeyDown={(e) => {
          props.onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if (e.key === "Enter" && jumpFocusOnEnter) {
            setTimeout(() => jumpFocusPastField(1));
          }
        }}
        className={cn(
          "peer border rounded-md transition-all duration-200 motion-reduce:transition-none focus:outline-none truncate",
          "focus:ring-2 focus:ring-primary focus:border-primary",
          floatingInvalidClasses,
          className,
        )}
        ref={inputRef}
      />
    );
  },
);
FloatingInput.displayName = "FloatingInput";

type FloatingLabelInputProps = FloatingInputProps &
  FloatingFieldMessageProps & {
    id?: string;
    label?: React.ReactNode;
    icon?: React.ReactNode;
    iconPosition?: "left" | "right";
    onIconClick?: () => void;
    /**
     * Nome acessível do botão do ícone (quando há `onIconClick`).
     * Ex.: `"Mostrar senha"`. Padrão: `"Ação do campo <label>"`.
     */
    iconAriaLabel?: string;
    labelClassName?: string;
    /** Classe do contêiner `FloatingField`. */
    containerClassName?: string;
    alwaysFloatingLabel?: boolean;
  };

const hasTextValue = (val: unknown) =>
  val !== undefined && val !== null && val !== "";

const FloatingLabelInput = React.forwardRef<
  HTMLInputElement,
  FloatingLabelInputProps
>(
  (
    {
      id,
      label,
      icon = null,
      iconPosition = "left",
      onIconClick,
      iconAriaLabel,
      labelClassName,
      containerClassName,
      alwaysFloatingLabel = false,
      mode,
      mask,
      transform,
      uppercase,
      required,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      onChange,
      ...props
    },
    ref,
  ) => {
    const a11y = useFloatingFieldA11y({
      id,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    });
    const isControlled = props.value !== undefined;
    const [uncontrolledHasValue, setUncontrolledHasValue] = useState(() =>
      hasTextValue(props.defaultValue),
    );
    const hasValue = isControlled
      ? hasTextValue(props.value)
      : uncontrolledHasValue;

    const labelStartClass = getFloatingLabelOffsetClass(
      Boolean(icon && iconPosition === "left"),
    );
    const floatingLabel = alwaysFloatingLabel || Boolean(props.placeholder);
    const placeholderClass = getFloatingPlaceholderClass(
      Boolean(label),
      floatingLabel,
    );
    const iconButtonLabel =
      iconAriaLabel ??
      (typeof label === "string" || typeof label === "number"
        ? `Ação do campo ${label}`
        : "Ação do campo");

    return (
      <FloatingFieldWithMessages show={a11y.showMessages} messages={a11y.messages}>
        <FloatingField className={containerClassName}>
          <FloatingInput
            ref={ref}
            id={a11y.id}
            mode={mode}
            mask={mask}
            transform={transform}
            uppercase={uppercase}
            required={required}
            aria-required={required || undefined}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.ariaInvalid}
            onChange={(event) => {
              if (!isControlled) {
                setUncontrolledHasValue(hasTextValue(event.target.value));
              }
              onChange?.(event);
            }}
            {...props}
            className={cn(
              icon && iconPosition === "left" && "ps-10",
              icon && iconPosition === "right" && "pe-10",
              props.className,
              placeholderClass,
            )}
          />
          <FloatingLabel
            htmlFor={a11y.id}
            required={required}
            data-has-value={hasValue}
            data-always-floating={floatingLabel ? true : undefined}
            className={cn(labelStartClass, labelClassName)}
          >
            {label}
          </FloatingLabel>
          {/* O ícone vem depois do input no DOM: a ordem de Tab segue input → ação. */}
          {icon ? (
            <div
              className={cn(
                "absolute inset-y-0 flex items-center pointer-events-none",
                iconPosition === "left" ? "inset-s-2" : "inset-e-2",
              )}
            >
              {onIconClick ? (
                <button
                  type="button"
                  onClick={onIconClick}
                  disabled={props.disabled}
                  {...{ [floatingFieldActionAttr]: "" }}
                  className="pointer-events-auto flex min-h-6 min-w-6 items-center justify-center rounded p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={iconButtonLabel}
                >
                  <span aria-hidden="true" className="flex">
                    {icon}
                  </span>
                </button>
              ) : (
                <span aria-hidden="true" className="pointer-events-none flex">
                  {icon}
                </span>
              )}
            </div>
          ) : null}
        </FloatingField>
      </FloatingFieldWithMessages>
    );
  },
);
FloatingLabelInput.displayName = "FloatingLabelInput";

export type { FloatingInputProps, FloatingLabelInputProps, FloatingLabelProps };
export { FloatingInput, FloatingLabel, FloatingLabelInput };
