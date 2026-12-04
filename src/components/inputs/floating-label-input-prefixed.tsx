import React, { useMemo, useRef, useState } from "react";
import { Select } from "@base-ui/react/select";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "cn";
import {
  FloatingField,
  FloatingFieldWithMessages,
  FloatingLabel,
  useFloatingFieldA11y,
  type FloatingFieldMessageProps,
} from "./floating-field";
import {
  floatingInvalidWithinClasses,
  getFloatingPlaceholderClass,
} from "./floating-field.styles";
import {
  FloatingInput,
  type FloatingInputProps,
} from "./floating-label-input";
import {
  dropdownItemClasses,
  dropdownListClasses,
  dropdownPopupClasses,
  dropdownPositionMethod,
  dropdownPositionerClasses,
  dropdownSelectedClasses,
  usePortalContainer,
} from "./autocomplete-shared";

export type PrefixOptionValue = string | number;

export type PrefixOption = {
  value: PrefixOptionValue;
  label: string;
  disabled?: boolean;
};

export type PrefixInputOption = string | PrefixOption;

function normalizePrefixOption(option: PrefixInputOption): PrefixOption {
  if (typeof option === "string") {
    return { value: option, label: option };
  }
  return option;
}

export type FloatingLabelInputPrefixedProps = Omit<
  FloatingInputProps,
  "children"
> &
  FloatingFieldMessageProps & {
  id?: string;
  label?: React.ReactNode;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  containerClassName?: string;

  /** Opções do seletor de prefixo. Aceita string ou { value, label, disabled }. */
  prefixOptions?: PrefixInputOption[];
  /** Valor controlado do prefixo. Omitido = não controlado. */
  prefixValue?: PrefixOptionValue | null;
  /** Valor inicial do prefixo (não controlado). */
  prefixDefaultValue?: PrefixOptionValue | null;
  onPrefixChange?: (value: PrefixOptionValue | null) => void;
  prefixName?: string;
  prefixPlaceholder?: string;
  prefixAriaLabel?: string;
  prefixDisabled?: boolean;
  /** Largura fixa do seletor. Configurável via classe Tailwind. @default "w-24" */
  prefixWidthClassName?: string;
  prefixTriggerClassName?: string;
  prefixDropdownClassName?: string;
};

const FloatingLabelInputPrefixed = React.forwardRef<
  HTMLInputElement,
  FloatingLabelInputPrefixedProps
>(
  (
    {
      id,
      label,
      labelClassName,
      alwaysFloatingLabel = false,
      containerClassName,
      className,
      disabled = false,

      prefixOptions = [],
      prefixValue,
      prefixDefaultValue,
      onPrefixChange,
      prefixName,
      prefixPlaceholder = "—",
      prefixAriaLabel,
      prefixDisabled = false,
      prefixWidthClassName = "w-24",
      prefixTriggerClassName,
      prefixDropdownClassName,

      required,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      onChange,

      ...inputProps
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
    const isInputControlled = inputProps.value !== undefined;
    const [uncontrolledHasValue, setUncontrolledHasValue] = useState(
      () =>
        inputProps.defaultValue !== undefined &&
        inputProps.defaultValue !== null &&
        inputProps.defaultValue !== "",
    );
    const hasInputValue = isInputControlled
      ? inputProps.value !== null && inputProps.value !== ""
      : uncontrolledHasValue;
    const containerRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [open, setOpen] = useState(false);
    const portalContainer = usePortalContainer(open, containerRef);

    const setInputRefs = (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref)
        (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
    };

    const focusInput = () => {
      if (disabled) return;
      // Aguarda o Select devolver o foco ao Trigger no close antes de mover ao input.
      setTimeout(() => inputRef.current?.focus(), 0);
    };

    const normalizedOptions = useMemo(
      () => prefixOptions.map(normalizePrefixOption),
      [prefixOptions],
    );

    const isPrefixControlled = prefixValue !== undefined;
    const [internalPrefix, setInternalPrefix] = useState<
      PrefixOptionValue | null
    >(prefixDefaultValue ?? null);
    const currentPrefix = isPrefixControlled
      ? (prefixValue ?? null)
      : internalPrefix;

    const handlePrefixChange = (next: PrefixOptionValue | null) => {
      if (!isPrefixControlled) {
        setInternalPrefix(next);
      }
      onPrefixChange?.(next);
      focusInput();
    };

    const prefixEffectivelyDisabled = disabled || prefixDisabled;
    const floatingLabel =
      alwaysFloatingLabel || Boolean(inputProps.placeholder);

    const resolvedPrefixAriaLabel =
      prefixAriaLabel ??
      (typeof label === "string" || typeof label === "number"
        ? `Prefixo de ${label}`
        : "Prefixo");

    return (
      <FloatingFieldWithMessages
        show={a11y.showMessages}
        messages={a11y.messages}
      >
      <Select.Root<PrefixOptionValue>
        value={currentPrefix}
        name={prefixName}
        onValueChange={(next) =>
          handlePrefixChange(next as PrefixOptionValue | null)
        }
        disabled={prefixEffectivelyDisabled}
        onOpenChange={(nextOpen) => setOpen(nextOpen)}
      >
        <FloatingField
          ref={containerRef}
          className={cn(
            "flex h-9 items-stretch overflow-visible rounded-md border border-input bg-transparent shadow-sm transition-all duration-200",
            "focus-within:border-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-primary",
            "motion-reduce:transition-none",
            open && "border-primary ring-2 ring-primary",
            floatingInvalidWithinClasses,
            disabled && "cursor-not-allowed opacity-50",
            containerClassName,
          )}
        >
          <Select.Trigger
            aria-label={resolvedPrefixAriaLabel}
            className={cn(
              "flex shrink-0 cursor-pointer items-center justify-between gap-1 rounded-s-[calc(var(--radius)-2px)] border-e border-input bg-muted/40 px-2 text-sm transition-colors outline-none",
              "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
              "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
              prefixWidthClassName,
              prefixTriggerClassName,
            )}
          >
            <Select.Value placeholder={prefixPlaceholder}>
              {(value: PrefixOptionValue | null) => {
                const match = normalizedOptions.find((opt) =>
                  Object.is(opt.value, value),
                );
                return (
                  <span className="truncate">
                    {match ? match.label : (prefixPlaceholder ?? "—")}
                  </span>
                );
              }}
            </Select.Value>
            <Select.Icon>
              <ChevronsUpDown
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground/70"
              />
            </Select.Icon>
          </Select.Trigger>

          <div className="relative min-w-0 flex-1">
            <FloatingInput
              ref={setInputRefs}
              id={a11y.id}
              disabled={disabled}
              required={required}
              aria-required={required || undefined}
              aria-describedby={a11y.describedBy}
              aria-invalid={a11y.ariaInvalid}
              onChange={(event) => {
                if (!isInputControlled) {
                  setUncontrolledHasValue(event.target.value !== "");
                }
                onChange?.(event);
              }}
              {...inputProps}
              className={cn(
                "h-full rounded-none rounded-e-[calc(var(--radius)-2px)] border-0 shadow-none",
                "focus:border-transparent focus:ring-0 focus-visible:ring-0",
                getFloatingPlaceholderClass(Boolean(label), floatingLabel),
                className,
              )}
            />
            <FloatingLabel
              htmlFor={a11y.id}
              required={required}
              data-has-value={hasInputValue}
              data-always-floating={floatingLabel ? true : undefined}
              className={cn("inset-s-2", labelClassName)}
            >
              {label}
            </FloatingLabel>
          </div>

          <Select.Portal container={portalContainer}>
            <Select.Positioner
              side="bottom"
              align="start"
              sideOffset={4}
              anchor={containerRef}
              positionMethod={dropdownPositionMethod}
              alignItemWithTrigger={false}
              className={dropdownPositionerClasses}
            >
              <Select.Popup
                className={cn(dropdownPopupClasses, prefixDropdownClassName)}
              >
                <Select.List className={dropdownListClasses}>
                  {normalizedOptions.map((option) => {
                    const selected = Object.is(option.value, currentPrefix);
                    return (
                      <Select.Item
                        key={String(option.value)}
                        value={option.value}
                        label={option.label}
                        disabled={option.disabled}
                        className={cn(
                          dropdownItemClasses,
                          selected && dropdownSelectedClasses,
                        )}
                      >
                        <Select.ItemText className="flex-1 truncate">
                          {option.label}
                        </Select.ItemText>
                        {selected ? (
                          <Select.ItemIndicator>
                            <Check
                              aria-hidden="true"
                              className="ml-2 h-4 w-4 shrink-0"
                            />
                          </Select.ItemIndicator>
                        ) : null}
                      </Select.Item>
                    );
                  })}
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </FloatingField>
      </Select.Root>
      </FloatingFieldWithMessages>
    );
  },
);
FloatingLabelInputPrefixed.displayName = "FloatingLabelInputPrefixed";

export type { PrefixOption as FloatingPrefixOption };
export { FloatingLabelInputPrefixed };
