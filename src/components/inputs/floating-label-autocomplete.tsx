import React, { useState, useRef, useEffect, forwardRef, useMemo } from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { cn } from "cn";
import {
  FloatingField,
  FloatingFieldWithMessages,
  FloatingLabel,
  floatingFieldActionAttr,
  useFloatingFieldA11y,
  type FloatingFieldMessageProps,
} from "./floating-field";
import {
  floatingInvalidClasses,
  getFloatingPlaceholderClass,
} from "./floating-field.styles";
import { Check, ChevronsUpDown, X, Loader2 } from "lucide-react";
import { jumpFocus } from "@/utils/focusHelper";
import { useRenderSync } from "@/hooks/useRenderSync";
import {
  containsRaw,
  DropdownContentSizer,
  dropdownEmptyClasses,
  dropdownItemClasses,
  dropdownListClasses,
  dropdownPopupClasses,
  dropdownPopupFitContentClasses,
  dropdownPositionMethod,
  dropdownPositionerClasses,
  dropdownSelectedClasses,
  dropdownSpinnerClasses,
  dropdownStatusClasses,
  getResultsAnnouncement,
  syncVirtualizerHighlight,
  useFixedVirtualizer,
  usePortalContainer,
  virtualRowStyle,
} from "./autocomplete-shared";

export type AutocompleteOption = {
  value: string | number;
  label: string;
  disabled?: boolean;
};

export type AutocompleteValue =
  | string
  | number
  | (AutocompleteOption & Record<string, unknown>)
  | null
  | undefined;

export type FloatingLabelAutocompleteProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "onChange" | "value"
> &
  FloatingFieldMessageProps & {
  id?: string;
  label?: React.ReactNode;
  value?: AutocompleteValue;
  onChange?: (value: AutocompleteValue) => void;
  onSearchChange?: (value: string) => void;
  isLoading?: boolean;
  options?: (string | AutocompleteOption)[];
  returnObject?: boolean;
  numeric?: boolean;
  customMask?: ((val: string) => string) | null;
  customFilter?:
    | ((query: string, options: AutocompleteOption[]) => AutocompleteOption[])
    | null;
  allowCustomValue?: boolean;
  preserveInputOnBlur?: boolean;
  className?: string;
  placeholder?: string;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  dropdownClassName?: string;
  /** Faz o dropdown crescer conforme o conteúdo, até 90vw (80vw em md). */
  dropdownFitContent?: boolean;
  jumpFocusOnSelect?: boolean;
  disabled?: boolean;
  uppercase?: boolean;
  allowProgrammaticClear?: boolean;
  /** Mostra o botão de limpar quando há valor. Padrão: `true`. */
  clearable?: boolean;
  /** Renderiza a lista com virtualização (listas locais grandes). */
  virtualized?: boolean;
  /** Altura fixa da linha (conteúdo excedente trunca). */
  itemHeight?: number;
  /** Mensagem customizada de "não encontrado". Aceita string ou JSX/TSX. */
  emptyMessage?: React.ReactNode;
  /** Alias para `emptyMessage` (mesmo comportamento). */
  customNotFoundMessage?: React.ReactNode;
  /** Texto exibido/anunciado enquanto `isLoading`. Padrão: "Carregando...". */
  loadingMessage?: React.ReactNode;
};

type SelectedRef = { rawValue: string | number; label: string } | null;

const FloatingLabelAutocomplete = forwardRef<
  HTMLInputElement,
  FloatingLabelAutocompleteProps
>(
  (
    {
      id,
      label,
      value = "",
      onChange,
      onSearchChange,
      isLoading = false,
      options = [],
      returnObject = false,
      numeric = false,
      customMask = null,
      customFilter = null,
      allowCustomValue = false,
      preserveInputOnBlur = false,
      className,
      placeholder = "",
      labelClassName,
      alwaysFloatingLabel = false,
      dropdownClassName,
      dropdownFitContent = false,
      jumpFocusOnSelect = true,
      disabled = false,
      uppercase = false,
      allowProgrammaticClear = false,
      clearable = true,
      virtualized = false,
      itemHeight = 36,
      emptyMessage,
      customNotFoundMessage,
      loadingMessage = "Carregando...",
      required,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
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
    const fieldId = a11y.id;
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [debouncedValue, setDebouncedValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const prevValueRef = useRef<AutocompleteValue>(value);
    const onSearchChangeRef = useRef(onSearchChange);
    const deselectRef = useRef(false);
    const suppressInputChangeRef = useRef(false);
    const highlightedRef = useRef<AutocompleteOption | null>(null);

    const [lastSelected, setLastSelected] = useState<SelectedRef>(null);
    const lastOnChangeValueRef = useRef<AutocompleteValue>(null);

    const portalContainer = usePortalContainer(open, containerRef);

    useEffect(() => {
      onSearchChangeRef.current = onSearchChange;
    }, [onSearchChange]);

    useRenderSync([disabled], () => {
      if (disabled) {
        setOpen(false);
        setIsTyping(false);
      }
    });

    useEffect(() => {
      if (value !== prevValueRef.current) {
        prevValueRef.current = value;
        setIsTyping(false);
      }
    }, [value]);

    useRenderSync(
      [value, returnObject, options, isTyping, allowProgrammaticClear],
      () => {
        if (isTyping) return;

        const valRaw =
          returnObject && typeof value === "object" && value !== null
            ? (value as AutocompleteOption).value
            : value;
        const isEmpty =
          valRaw === "" || valRaw === null || valRaw === undefined;

        if (isEmpty && !allowProgrammaticClear) {
          if (
            lastSelected?.rawValue &&
            options.length &&
            !options.some(
              (opt) =>
                (typeof opt === "string" ? opt : opt.value) ==
                lastSelected.rawValue,
            )
          ) {
            return;
          }
          setInputValue("");
          setLastSelected(null);
          return;
        }

        const normOptions = (options || []).map((opt) =>
          typeof opt === "string" ? { value: opt, label: opt } : opt,
        );

        const exatoMatch = normOptions.find((opt) => opt.value == valRaw);

        if (exatoMatch) {
          setInputValue(String(exatoMatch.label || ""));
          setLastSelected({
            rawValue: exatoMatch.value,
            label: exatoMatch.label,
          });
        } else {
          if (lastSelected && lastSelected.rawValue == valRaw) {
            setInputValue(String(lastSelected.label || ""));
          } else {
            const labelText =
              returnObject && typeof value === "object" && value !== null
                ? (value as AutocompleteOption).label
                : value;
            setInputValue(String(labelText || valRaw || ""));
          }
        }
      },
      true,
    );

    useRenderSync(
      [inputValue, isTyping],
      () => {
        if (!isTyping) setDebouncedValue(inputValue);
      },
      true,
    );

    useEffect(() => {
      if (!isTyping) return;

      const timer = setTimeout(() => {
        setDebouncedValue(inputValue);
        onSearchChangeRef.current?.(inputValue);
      }, 300);

      return () => clearTimeout(timer);
    }, [inputValue, isTyping]);

    const normalizedOptions = useMemo<AutocompleteOption[]>(() => {
      return (options || []).map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt,
      );
    }, [options]);

    const filteredOptions = useMemo<AutocompleteOption[]>(() => {
      if (isLoading) return normalizedOptions;

      if (
        (isTyping || preserveInputOnBlur) &&
        typeof debouncedValue === "string" &&
        debouncedValue.trim()
      ) {
        if (typeof customFilter === "function") {
          return customFilter(debouncedValue, normalizedOptions);
        }

        const q = String(debouncedValue).toLowerCase();
        return normalizedOptions.filter((opt) => containsRaw(opt.label, q));
      }

      return normalizedOptions;
    }, [
      isLoading,
      normalizedOptions,
      isTyping,
      preserveInputOnBlur,
      debouncedValue,
      customFilter,
    ]);

    const virtual = useFixedVirtualizer(filteredOptions.length, itemHeight);

    useEffect(() => {
      if (!open && virtualized) {
        virtual.virtualizer.scrollToOffset(0);
      }
    }, [open, virtualized, virtual.virtualizer]);

    const getRawValue = () =>
      returnObject && typeof value === "object" && value !== null
        ? (value as AutocompleteOption).value
        : (value as string | number | null | undefined);

    const handleSelectOption = (option: AutocompleteOption) => {
      if (option.disabled) return;

      const valRaw = getRawValue();
      const isAlreadySelected = option.value == valRaw;

      if (isAlreadySelected) {
        if (onChange) onChange(returnObject ? null : "");
        setInputValue("");
        setLastSelected(null);
        setIsTyping(false);
        deselectRef.current = true;
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
        return;
      }

      setIsTyping(false);

      const nextValue = returnObject ? option : option.value;
      if (onChange) onChange(nextValue);

      setInputValue(option.label);
      setLastSelected({
        rawValue: option.value,
        label: option.label,
      });

      setOpen(false);
    };

    const commitCustomValue = (str: string) => {
      const trimStr = (str || "").trim();

      if (!trimStr) {
        setInputValue("");
        setDebouncedValue("");
        setLastSelected(null);
        if (onChange) onChange(returnObject ? null : "");
        setIsTyping(false);
        setOpen(false);
        return;
      }

      const valRaw = getRawValue();

      const selectMatch = (match: AutocompleteOption) => {
        if (match.value == valRaw) {
          setIsTyping(false);
          setInputValue(match.label);
          setDebouncedValue(match.label);
          setOpen(false);
        } else {
          handleSelectOption(match);
        }
      };

      const exactMatch = normalizedOptions.find(
        (o) =>
          !o.disabled &&
          String(o.label).toLowerCase() === trimStr.toLowerCase(),
      );
      if (exactMatch) {
        selectMatch(exactMatch);
        return;
      }

      let currentMatches: AutocompleteOption[] = [];
      if (typeof customFilter === "function") {
        currentMatches = customFilter(trimStr, normalizedOptions).filter(
          (option) => !option.disabled,
        );
      } else {
        const q = trimStr.toLowerCase();
        currentMatches = normalizedOptions.filter(
          (opt) => !opt.disabled && containsRaw(opt.label, q),
        );
      }

      if (currentMatches.length === 1 && !allowCustomValue) {
        selectMatch(currentMatches[0]);
        return;
      }

      if (allowCustomValue) {
        const customObj = returnObject
          ? { value: trimStr, label: trimStr, __custom: true }
          : trimStr;

        setLastSelected({ rawValue: trimStr, label: trimStr });

        if (lastOnChangeValueRef.current !== customObj) {
          lastOnChangeValueRef.current = customObj;
          if (onChange) onChange(customObj);
        }

        setIsTyping(false);
        setInputValue(trimStr);
        setDebouncedValue(trimStr);
        setOpen(false);
      } else {
        if (!preserveInputOnBlur) {
          const isEmpty =
            valRaw === "" || valRaw === null || valRaw === undefined;

          if (isEmpty) {
            setInputValue("");
            setDebouncedValue("");
            if (onChange) onChange(returnObject ? null : "");
            setLastSelected(null);
          } else {
            const exatoMatch = normalizedOptions.find(
              (opt) => opt.value == valRaw,
            );
            if (exatoMatch) {
              setInputValue(String(exatoMatch.label || ""));
              setDebouncedValue(String(exatoMatch.label || ""));
            } else if (lastSelected?.rawValue == valRaw) {
              setInputValue(String(lastSelected.label || ""));
              setDebouncedValue(String(lastSelected.label || ""));
            } else {
              const labelText =
                returnObject && typeof value === "object" && value !== null
                  ? (value as AutocompleteOption).label
                  : value;
              setInputValue(String(labelText || valRaw || ""));
              setDebouncedValue(String(labelText || valRaw || ""));
            }
          }
          setIsTyping(false);
        }
        setOpen(false);
      }
    };

    const handleClear = (e: React.MouseEvent) => {
      e.preventDefault();

      setIsTyping(false);
      setInputValue("");
      setDebouncedValue("");
      setLastSelected(null);
      setOpen(true);

      if (onChange) onChange(returnObject ? null : "");
      onSearchChangeRef.current?.("");

      setTimeout(() => inputRef.current?.focus(), 0);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (isTyping) {
        const str = typeof inputValue === "string" ? inputValue.trim() : "";
        commitCustomValue(str);
      }

      setOpen(false);

      if (props.onBlur) {
        props.onBlur(e);
      }
    };

    const handleInputValueChange = (next: string, reason?: string) => {
      if (reason === "item-press" || suppressInputChangeRef.current) {
        suppressInputChangeRef.current = false;
        return;
      }
      if (disabled) return;

      // Escape com a lista fechada (padrão APG): limpa o campo sem reabrir.
      if (reason === "escape-key" && next === "") {
        if (!clearable) return;
        setIsTyping(false);
        setInputValue("");
        setDebouncedValue("");
        setLastSelected(null);
        if (onChange) onChange(returnObject ? null : "");
        onSearchChangeRef.current?.("");
        return;
      }

      let v = next;

      if (typeof customMask === "function") v = customMask(v);
      else if (numeric) {
        v = String(v || "").replace(/\D/g, "");
        if (props.maxLength) v = v.slice(0, props.maxLength);
      }

      if (uppercase) {
        v = String(v || "").toUpperCase();
      }

      setInputValue(v);
      setIsTyping(true);
      setOpen(true);
    };

    const handleOpenChange = (nextOpen: boolean, reason?: string) => {
      if (!nextOpen && reason === "item-press" && deselectRef.current) {
        deselectRef.current = false;
        return;
      }
      deselectRef.current = false;
      setOpen(nextOpen);
    };

    const handleItemHighlighted = (
      item: AutocompleteOption | undefined,
      details?: { reason?: string; index?: number },
    ) => {
      highlightedRef.current = item ?? null;
      if (virtualized) {
        syncVirtualizerHighlight(
          virtual.virtualizer,
          details?.index,
          details?.reason,
          filteredOptions.length,
        );
      }
    };

    const selectAndFocus = (option: AutocompleteOption) => {
      if (option.disabled) return;
      suppressInputChangeRef.current = true;
      const wasSelected = option.value == getRawValue();
      handleSelectOption(option);
      if (!wasSelected && jumpFocusOnSelect) {
        setTimeout(() => jumpFocus(1));
      }
    };

    const valRaw = getRawValue();
    const hasValue =
      (valRaw !== null && valRaw !== undefined && valRaw !== "") ||
      (typeof inputValue === "string" && inputValue.trim() !== "");

    const resolvedEmptyMessage =
      customNotFoundMessage ??
      emptyMessage ??
      (allowCustomValue
        ? "Ao sair do campo, o valor digitado será usado"
        : "Nenhuma opção encontrada");

    const renderItem = (
      opt: AutocompleteOption,
      idx: number,
      style?: React.CSSProperties,
    ) => {
      const isSelected = opt.value == valRaw;
      return (
        <Autocomplete.Item
          key={`${opt.value}-${idx}`}
          value={opt}
          disabled={opt.disabled}
          aria-selected={isSelected}
          index={virtualized ? idx : undefined}
          aria-setsize={virtualized ? filteredOptions.length : undefined}
          aria-posinset={virtualized ? idx + 1 : undefined}
          style={style}
          onClick={() => selectAndFocus(opt)}
          className={cn(
            dropdownItemClasses,
            isSelected && dropdownSelectedClasses,
          )}
        >
          <span className="flex-1 truncate">{opt.label}</span>
          {isSelected ? (
            <Check aria-hidden="true" className="ml-2 h-4 w-4 shrink-0" />
          ) : null}
        </Autocomplete.Item>
      );
    };

    const resultsAnnouncement =
      open && !isLoading && filteredOptions.length > 0
        ? getResultsAnnouncement(filteredOptions.length)
        : "";

    return (
      <FloatingFieldWithMessages
        show={a11y.showMessages}
        messages={a11y.messages}
      >
      <Autocomplete.Root
        id={fieldId}
        items={normalizedOptions}
        filteredItems={filteredOptions}
        value={inputValue}
        onValueChange={(next, details) =>
          handleInputValueChange(
            next,
            (details as { reason?: string } | undefined)?.reason,
          )
        }
        open={open}
        onOpenChange={(nextOpen, details) =>
          handleOpenChange(
            nextOpen,
            (details as { reason?: string } | undefined)?.reason,
          )
        }
        onItemHighlighted={(item, details) =>
          handleItemHighlighted(
            item as AutocompleteOption | undefined,
            details as { reason?: string; index?: number } | undefined,
          )
        }
        mode="list"
        autoHighlight
        disabled={disabled}
        virtualized={virtualized}
      >
        <FloatingField ref={containerRef}>
          <Autocomplete.Input
            {...(props as React.ComponentPropsWithoutRef<"input">)}
            disabled={disabled}
            required={required}
            aria-required={required || undefined}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.ariaInvalid}
            autoComplete="off"
            id={fieldId}
            ref={(el) => {
              inputRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            placeholder={placeholder || " "}
            onFocus={(e) => {
              if (disabled) return;
              if (props.onFocus) props.onFocus(e);
              setOpen(true);
            }}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              props.onKeyDown?.(e);
              if (disabled || e.defaultPrevented) return;
              if (e.key === "Enter") {
                if (highlightedRef.current) return;
                e.preventDefault();
                commitCustomValue(inputValue);
                if (jumpFocusOnSelect && !value) {
                  setTimeout(() => jumpFocus(1));
                }
              } else if (e.key === "Tab") {
                if (isTyping) {
                  commitCustomValue(inputValue);
                }
                setOpen(false);
              }
            }}
            className={cn(
              "peer flex h-9 w-full truncate rounded-md border bg-transparent px-3 py-1 pr-8 text-sm shadow-sm transition-all duration-200 motion-reduce:transition-none focus:outline-none",
              getFloatingPlaceholderClass(
                Boolean(label),
                alwaysFloatingLabel || Boolean(placeholder),
              ),
              !open && "border-input",
              "focus:border-primary focus:ring-2 focus:ring-primary",
              open && !disabled && "border-primary ring-2 ring-primary",
              floatingInvalidClasses,
              className,
            )}
          />

          <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1">
            {hasValue && clearable && !disabled ? (
              <button
                tabIndex={-1}
                type="button"
                onMouseDown={handleClear}
                {...{ [floatingFieldActionAttr]: "" }}
                className="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:bg-muted motion-reduce:transition-none"
                aria-label="Limpar seleção"
                title="Limpar seleção (Esc)"
              >
                <X aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
              </button>
            ) : (
              <ChevronsUpDown
                className={cn(
                  "h-4 w-4",
                  disabled
                    ? "text-muted-foreground/50"
                    : "text-muted-foreground/70",
                )}
                aria-hidden="true"
              />
            )}
          </div>

          <Autocomplete.Portal container={portalContainer}>
            <Autocomplete.Positioner
              side="bottom"
              align="start"
              sideOffset={4}
              anchor={containerRef}
              positionMethod={dropdownPositionMethod}
              className={dropdownPositionerClasses}
            >
              <Autocomplete.Popup
                className={cn(
                  dropdownPopupClasses,
                  dropdownFitContent && dropdownPopupFitContentClasses,
                  dropdownClassName,
                )}
              >
                <Autocomplete.Status>
                  {isLoading ? (
                    <span className={dropdownStatusClasses}>
                      <Loader2
                        aria-hidden="true"
                        className={dropdownSpinnerClasses}
                      />
                      {loadingMessage}
                    </span>
                  ) : resultsAnnouncement ? (
                    <span className="sr-only">{resultsAnnouncement}</span>
                  ) : null}
                </Autocomplete.Status>
                <Autocomplete.Empty>
                  {isLoading ? null : (
                    <div className={dropdownEmptyClasses}>
                      {resolvedEmptyMessage}
                    </div>
                  )}
                </Autocomplete.Empty>
                <Autocomplete.List
                  aria-busy={isLoading || undefined}
                  className={virtualized ? undefined : dropdownListClasses}
                >
                  {isLoading ? null : virtualized ? (
                    <VirtualizedRows
                      items={filteredOptions}
                      itemHeight={itemHeight}
                      virtual={virtual}
                      fitContent={dropdownFitContent}
                      renderRow={(opt, idx, style) =>
                        renderItem(opt, idx, style)
                      }
                    />
                  ) : (
                    filteredOptions.map((opt, idx) => renderItem(opt, idx))
                  )}
                </Autocomplete.List>
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>

          <FloatingLabel
            htmlFor={fieldId}
            required={required}
            data-has-value={hasValue}
            data-always-floating={
              alwaysFloatingLabel || Boolean(placeholder) ? true : undefined
            }
            className={labelClassName}
          >
            {label}
          </FloatingLabel>
        </FloatingField>
      </Autocomplete.Root>
      </FloatingFieldWithMessages>
    );
  },
);

function VirtualizedRows({
  items,
  itemHeight,
  virtual,
  fitContent,
  renderRow,
}: {
  items: AutocompleteOption[];
  itemHeight: number;
  virtual: ReturnType<typeof useFixedVirtualizer>;
  fitContent: boolean;
  renderRow: (
    opt: AutocompleteOption,
    idx: number,
    style: React.CSSProperties,
  ) => React.ReactNode;
}) {
  const { scrollRef, totalSize, virtualItems } = virtual;
  if (items.length === 0) return null;
  return (
    <div
      ref={scrollRef}
      role="presentation"
      className="max-h-60 overflow-auto"
    >
      {fitContent ? (
        <DropdownContentSizer labels={items.map((item) => item.label)} />
      ) : null}
      <div
        role="presentation"
        className="relative w-full"
        style={{ height: totalSize }}
      >
        {virtualItems.map((vi) => {
          const opt = items[vi.index];
          if (!opt) return null;
          return (
            <React.Fragment key={vi.key}>
              {renderRow(opt, vi.index, virtualRowStyle(vi.start, itemHeight))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

FloatingLabelAutocomplete.displayName = "FloatingLabelAutocomplete";
export { FloatingLabelAutocomplete };
