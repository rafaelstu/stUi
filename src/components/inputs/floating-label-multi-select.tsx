import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronsUpDown, Loader2, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FloatingField,
  FloatingFieldWithMessages,
  FloatingLabel,
  floatingFieldActionAttr,
  useFloatingFieldA11y,
  type FloatingFieldMessageProps,
} from "./floating-field";
import {
  floatingInvalidWithinClasses,
  getFloatingPlaceholderClass,
} from "./floating-field.styles";
import { cn } from "cn";
import { normalize } from "@/utils/normalizer";
import { jumpFocus } from "@/utils/focusHelper";
import {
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
  getSelectionSummary,
  multiSelectDropdownFitContentMinWidthClasses,
  multiSelectDropdownMinWidthClasses,
  syncVirtualizerHighlight,
  useDebouncedValue,
  useFixedVirtualizer,
  usePortalContainer,
  virtualRowStyle,
} from "./autocomplete-shared";

export type MultiSelectOptionValue = string | number;

export type MultiSelectOption<
  TValue extends MultiSelectOptionValue = MultiSelectOptionValue,
> = {
  value: TValue;
  label: string;
  disabled?: boolean;
};

export type MultiSelectInputOption<
  TValue extends MultiSelectOptionValue = MultiSelectOptionValue,
> = string | MultiSelectOption<TValue>;

type BaseProps<TValue extends MultiSelectOptionValue = MultiSelectOptionValue> =
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> &
  FloatingFieldMessageProps & {
    label?: React.ReactNode;
    options?: MultiSelectInputOption<TValue>[];

    returnObject?: boolean;

    isLoading?: boolean;

    customFilter?:
      | ((
          query: string,
          options: MultiSelectOption<TValue>[],
        ) => MultiSelectOption<TValue>[])
      | null;

    onSearchChange?: (value: string) => void;

    showSelectAllButtons?: boolean;

    maxSelected?: number;
    onMaxSelected?: (selectedCount: number) => void;

    jumpFocusOnSelect?: boolean;

    /** Mensagem customizada de "não encontrado". Aceita string ou JSX/TSX. */
    emptyMessage?: React.ReactNode;
    /** Alias para `emptyMessage` (mesmo comportamento). */
    customNotFoundMessage?: React.ReactNode;
    loadingMessage?: React.ReactNode;

    searchDebounceMs?: number;

    className?: string;
    dropdownClassName?: string;
    /** Faz o dropdown crescer conforme o conteúdo, até 90vw (80vw em md). */
    dropdownFitContent?: boolean;
    badgeClassName?: string;
    labelClassName?: string;
    alwaysFloatingLabel?: boolean;

    renderOption?: (
      option: MultiSelectOption<TValue>,
      state: {
        selected: boolean;
        active: boolean;
      },
    ) => React.ReactNode;

    renderBadge?: (
      option: MultiSelectOption<TValue>,
      onRemove: () => void,
    ) => React.ReactNode;

    /**
     * Quantidade de badges visíveis antes do contador "+N". Padrão: 1.
     * Use `0` para mostrar só o contador.
     */
    maxVisibleBadges?: number;

    /** Renderiza a lista com virtualização (listas locais grandes). */
    virtualized?: boolean;
    /** Altura fixa da linha (conteúdo excedente trunca). */
    itemHeight?: number;
  };

export type FloatingLabelMultiSelectProps<
  TValue extends MultiSelectOptionValue = MultiSelectOptionValue,
> = BaseProps<TValue> &
  (
    | {
        returnObject?: false;
        value?: TValue[];
        onChange?: (value: TValue[]) => void;
      }
    | {
        returnObject: true;
        value?: MultiSelectOption<TValue>[];
        onChange?: (value: MultiSelectOption<TValue>[]) => void;
      }
  );

function normalizeOption<TValue extends MultiSelectOptionValue>(
  option: MultiSelectInputOption<TValue>,
): MultiSelectOption<TValue> {
  if (typeof option === "string") {
    return {
      value: option as TValue,
      label: option,
    };
  }

  return option;
}

function isEqualOptionValue(a: unknown, b: unknown) {
  if (
    a !== null &&
    typeof a === "object" &&
    b !== null &&
    typeof b === "object" &&
    "value" in a &&
    "value" in b
  ) {
    return Object.is(
      (a as { value: unknown }).value,
      (b as { value: unknown }).value,
    );
  }
  return Object.is(a, b);
}

function isEqualValue(a: unknown, b: unknown) {
  return Object.is(a, b);
}

const FloatingLabelMultiSelect = forwardRef<
  HTMLInputElement,
  FloatingLabelMultiSelectProps
>(
  (
    {
      label,
      options = [],
      value,
      onChange,
      returnObject = false,
      isLoading = false,
      customFilter = null,
      onSearchChange,
      showSelectAllButtons = false,
      maxSelected = Number.MAX_SAFE_INTEGER,
      onMaxSelected,
      jumpFocusOnSelect = false,
      emptyMessage,
      customNotFoundMessage,
      loadingMessage = "Carregando...",
      searchDebounceMs = 300,
      className,
      dropdownClassName,
      dropdownFitContent = false,
      badgeClassName,
      labelClassName,
      alwaysFloatingLabel = false,
      renderOption,
      renderBadge,
      maxVisibleBadges = 1,
      disabled = false,
      placeholder = "",
      id,
      required,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      virtualized = false,
      itemHeight = 36,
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
    const inputId = a11y.id;
    const selectionSummaryId = `${inputId}-selecao`;
    // Anúncios (aria-live) de remoções, limpeza e limite atingido.
    const [announcement, setAnnouncement] = useState("");

    const containerRef = useRef<HTMLDivElement | null>(null);
    const [highlighted, setHighlighted] = useState<MultiSelectOption | null>(
      null,
    );

    const focusInput = useCallback(() => {
      document.getElementById(inputId)?.focus();
    }, [inputId]);

    const normalizedOptions = useMemo(
      () => options.map(normalizeOption),
      [options],
    );

    const isControlled = Array.isArray(value);

    const [internalValue, setInternalValue] = useState<MultiSelectOption[]>([]);

    const currentValue = useMemo(() => {
      if (isControlled) {
        if (returnObject) {
          return (value || []) as MultiSelectOption[];
        }

        return (value as MultiSelectOptionValue[])
          .map((v) =>
            normalizedOptions.find((opt) => isEqualValue(opt.value, v)),
          )
          .filter((opt): opt is MultiSelectOption => opt !== undefined);
      }

      return internalValue;
    }, [internalValue, isControlled, normalizedOptions, returnObject, value]);

    const visibleBadgeCount = Number.isNaN(maxVisibleBadges)
      ? 1
      : Math.max(0, Math.floor(maxVisibleBadges));
    const hiddenBadgeCount = Math.max(
      0,
      currentValue.length - visibleBadgeCount,
    );

    const emitChange = useCallback(
      (next: MultiSelectOption[]) => {
        if (!isControlled) {
          setInternalValue(next);
        }

        if (!onChange) return;

        if (returnObject) {
          (onChange as (value: MultiSelectOption[]) => void)(next);

          return;
        }

        (onChange as (value: MultiSelectOptionValue[]) => void)(
          next.map((item) => item.value),
        );
      },
      [isControlled, onChange, returnObject],
    );

    const [open, setOpen] = useState(false);

    const [inputValue, setInputValue] = useState("");

    const debouncedValue = useDebouncedValue(inputValue, searchDebounceMs);
    const onSearchChangeRef = useRef(onSearchChange);
    const portalContainer = usePortalContainer(open, containerRef);

    useEffect(() => {
      onSearchChangeRef.current = onSearchChange;
    }, [onSearchChange]);

    const filteredOptions = useMemo(() => {
      if (isLoading) return normalizedOptions;

      const query = debouncedValue.trim();

      if (!query) return normalizedOptions;

      if (customFilter) {
        return customFilter(query, normalizedOptions);
      }

      const normalizedQuery = normalize(query);

      return normalizedOptions.filter((option) =>
        normalize(option.label).includes(normalizedQuery),
      );
    }, [customFilter, debouncedValue, isLoading, normalizedOptions]);

    const virtual = useFixedVirtualizer(filteredOptions.length, itemHeight);
    const {
      scrollRef: virtualScrollRef,
      totalSize: virtualTotalSize,
      virtualItems,
    } = virtual;

    // Ao fechar, zera o scrollOffset interno do virtualizer para que a
    // próxima abertura comece do topo (o div novo já monta com scrollTop 0).
    useEffect(() => {
      if (!open && virtualized) {
        virtual.virtualizer.scrollToOffset(0);
      }
    }, [open, virtualized, virtual.virtualizer]);

    useEffect(() => {
      onSearchChangeRef.current?.(debouncedValue);
    }, [debouncedValue]);

    const isSelected = useCallback(
      (option: MultiSelectOption) => {
        return currentValue.some((selected) =>
          isEqualValue(selected.value, option.value),
        );
      },
      [currentValue],
    );

    const removeOption = useCallback(
      (option: MultiSelectOption) => {
        emitChange(
          currentValue.filter(
            (item) => !isEqualValue(item.value, option.value),
          ),
        );
        setAnnouncement(`${option.label} removido`);

        focusInput();
      },
      [currentValue, emitChange, focusInput],
    );

    const handleSelectedValueChange = useCallback(
      (next: MultiSelectOption[]) => {
        if (next.length > maxSelected) {
          onMaxSelected?.(currentValue.length);
          setAnnouncement(`Limite de ${maxSelected} seleções atingido`);
          return;
        }
        if (next.length === 0 && currentValue.length > 0) {
          setAnnouncement("Todas as seleções foram removidas");
        } else {
          setAnnouncement("");
        }
        const added = next.find(
          (opt) =>
            !currentValue.some((cur) => isEqualValue(cur.value, opt.value)),
        );
        emitChange(next);
        setInputValue("");
        if (added) {
          if (jumpFocusOnSelect) {
            setTimeout(() => {
              jumpFocus(1);
            });
          } else {
            focusInput();
          }
        } else {
          focusInput();
        }
      },
      [
        currentValue,
        emitChange,
        focusInput,
        jumpFocusOnSelect,
        maxSelected,
        onMaxSelected,
      ],
    );

    const handleSearchInputChange = useCallback(
      (next: string, isItemPress?: boolean) => {
        if (isItemPress) {
          setInputValue("");
          return;
        }
        setInputValue(next);
        setOpen(true);
      },
      [],
    );

    const handleOpenChange = useCallback(
      (
        nextOpen: boolean,
        details?: { reason?: string; cancel?: () => void },
      ) => {
        if (!nextOpen && details?.reason === "item-press") {
          details.cancel?.();
          return;
        }
        setOpen(nextOpen);
      },
      [],
    );

    const handleItemHighlighted = useCallback(
      (
        item: MultiSelectOption | undefined,
        details?: { reason?: string; index?: number },
      ) => {
        const next = item ?? null;
        setHighlighted(next);
        if (virtualized) {
          syncVirtualizerHighlight(
            virtual.virtualizer,
            details?.index,
            details?.reason,
            filteredOptions.length,
          );
        }
      },
      [filteredOptions.length, virtual.virtualizer, virtualized],
    );

    const hasValue = currentValue.length > 0 || inputValue.trim() !== "";

    const resolvedEmptyMessage =
      customNotFoundMessage ?? emptyMessage ?? "Nenhuma opção encontrada";

    const clearAll = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setAnnouncement("Todas as seleções foram removidas");

      emitChange([]);

      setInputValue("");
      setOpen(true);

      focusInput();
    };

    const selectAllFilteredOptions = useCallback(
      (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const unselectedOptions = filteredOptions.filter(
          (option) => !option.disabled && !isSelected(option),
        );

        if (unselectedOptions.length === 0) {
          focusInput();
          return;
        }

        const availableSlots = maxSelected - currentValue.length;

        if (availableSlots <= 0) {
          onMaxSelected?.(currentValue.length);
          setAnnouncement(`Limite de ${maxSelected} seleções atingido`);
          focusInput();
          return;
        }

        const nextOptions = unselectedOptions.slice(0, availableSlots);

        emitChange([...currentValue, ...nextOptions]);
        setAnnouncement(
          nextOptions.length === 1
            ? "1 opção selecionada"
            : `${nextOptions.length} opções selecionadas`,
        );

        if (nextOptions.length < unselectedOptions.length) {
          onMaxSelected?.(currentValue.length + nextOptions.length);
        }

        setOpen(true);
        focusInput();
      },
      [
        currentValue,
        emitChange,
        isSelected,
        maxSelected,
        onMaxSelected,
        filteredOptions,
        focusInput,
      ],
    );

    const clearAllFromDropdown = useCallback(
      (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();

        emitChange([]);
        setAnnouncement("Todas as seleções foram removidas");

        setInputValue("");
        setOpen(true);
        onSearchChange?.("");

        focusInput();
      },
      [emitChange, focusInput, onSearchChange],
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      switch (e.key) {
        case "Backspace":
        case "Delete": {
          if (inputValue) return;

          const last = currentValue[currentValue.length - 1];

          if (last) {
            removeOption(last);
          }

          break;
        }
        default:
          break;
      }
    };

    const renderRow = (
      option: MultiSelectOption,
      index: number,
      style?: React.CSSProperties,
    ) => {
      const selected = isSelected(option);
      const active =
        !!highlighted && isEqualValue(highlighted.value, option.value);

      return (
        <Combobox.Item
          key={String(option.value)}
          value={option}
          disabled={option.disabled}
          index={virtualized ? index : undefined}
          aria-setsize={virtualized ? filteredOptions.length : undefined}
          aria-posinset={virtualized ? index + 1 : undefined}
          style={style}
          className={cn(
            dropdownItemClasses,
            !active && selected && dropdownSelectedClasses,
          )}
        >
          {renderOption ? (
            renderOption(option, {
              selected,
              active,
            })
          ) : (
            <>
              <span className="truncate">{option.label}</span>

              {selected ? <Check aria-hidden="true" className="ml-2 h-4 w-4 shrink-0" /> : null}
            </>
          )}
        </Combobox.Item>
      );
    };

    return (
      <FloatingFieldWithMessages
        show={a11y.showMessages}
        messages={a11y.messages}
      >
      <Combobox.Root
        id={inputId}
        items={normalizedOptions}
        filteredItems={filteredOptions}
        multiple
        value={currentValue}
        onValueChange={(next) =>
          handleSelectedValueChange(next as MultiSelectOption[])
        }
        isItemEqualToValue={isEqualOptionValue}
        itemToStringLabel={(option: MultiSelectOption) => option.label}
        inputValue={inputValue}
        onInputValueChange={(next, details) =>
          handleSearchInputChange(
            next,
            (details as { isItemPress?: boolean } | undefined)?.isItemPress,
          )
        }
        open={open}
        onOpenChange={(nextOpen, details) =>
          handleOpenChange(
            nextOpen,
            details as { reason?: string; cancel?: () => void } | undefined,
          )
        }
        onItemHighlighted={(item, details) =>
          handleItemHighlighted(
            item as MultiSelectOption | undefined,
            details as { reason?: string; index?: number } | undefined,
          )
        }
        autoHighlight
        disabled={disabled}
        virtualized={virtualized}
      >
        <FloatingField ref={containerRef}>
          <span id={selectionSummaryId} className="sr-only">
            {getSelectionSummary(currentValue.map((option) => option.label))}
          </span>
          <span aria-live="polite" className="sr-only">
            {announcement}
          </span>
          <div
            className={cn(
              "peer flex h-9 w-full items-center gap-1 overflow-hidden rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-all",
              "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary",
              "motion-reduce:transition-none",
              floatingInvalidWithinClasses,
              disabled && "cursor-not-allowed opacity-50",
              className,
            )}
            onClick={() => {
              if (disabled) return;

              focusInput();
              setOpen(true);
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
              {currentValue.slice(0, visibleBadgeCount).map((option) => {
                if (renderBadge) {
                  return (
                    <React.Fragment key={String(option.value)}>
                      {renderBadge(option, () => removeOption(option))}
                    </React.Fragment>
                  );
                }

                return (
                  <Badge
                    key={String(option.value)}
                    variant="secondary"
                    className={cn(
                      "max-w-[70%] gap-1 overflow-hidden",
                      visibleBadgeCount > 1 && "min-w-0 shrink",
                      badgeClassName,
                    )}
                  >
                    <span className="truncate" title={option.label}>
                      {option.label}
                    </span>

                    {!disabled ? (
                      // Fora da ordem de Tab (Backspace remove o último pelo
                      // teclado), mas com nome acessível e ativável por
                      // clique/toque/leitor de tela (onClick).
                      <button
                        type="button"
                        tabIndex={-1}
                        {...{ [floatingFieldActionAttr]: "" }}
                        aria-label={`Remover ${option.label}`}
                        title={`Remover ${option.label}`}
                        onMouseDown={(e) => {
                          // Mantém o foco no input.
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();

                          removeOption(option);
                        }}
                        className="-me-1 flex h-4 w-4 items-center justify-center rounded-full hover:bg-muted"
                      >
                        <X aria-hidden="true" className="h-3 w-3" />
                      </button>
                    ) : null}
                  </Badge>
                );
              })}

              {hiddenBadgeCount > 0 ? (
                <Badge
                  variant="secondary"
                  className={badgeClassName}
                  title={currentValue
                    .slice(visibleBadgeCount)
                    .map((option) => option.label)
                    .join(", ")}
                >
                  <span aria-hidden="true">+{hiddenBadgeCount}</span>
                  <span className="sr-only">
                    {`mais ${hiddenBadgeCount} ${hiddenBadgeCount === 1 ? "selecionada" : "selecionadas"}`}
                  </span>
                </Badge>
              ) : null}

              <Combobox.Input
                {...props}
                ref={ref}
                id={inputId}
                disabled={disabled}
                // `required` nativo não serve: o texto de busca fica vazio
                // mesmo com itens selecionados. Comunica via aria-required.
                aria-required={required || undefined}
                aria-invalid={a11y.ariaInvalid}
                aria-describedby={
                  [selectionSummaryId, a11y.describedBy]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                autoComplete="off"
                value={inputValue}
                placeholder={
                  currentValue.length ? "" : placeholder || " "
                }
                onFocus={(e) => {
                  props.onFocus?.(e);
                  setOpen(true);
                }}
                onBlur={(e) => {
                  // Itens do popup usam preventDefault no mousedown, então o blur
                  // aqui significa que o foco saiu do campo (Tab ou click fora).
                  if (
                    !containerRef.current?.contains(
                      e.relatedTarget as Node | null,
                    )
                  ) {
                    setOpen(false);
                  }
                  props.onBlur?.(e);
                }}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setOpen(true);
                }}
                onKeyDown={(e) => {
                  props.onKeyDown?.(e);
                  if (e.defaultPrevented || disabled) return;
                  handleKeyDown(e);
                }}
                className={cn(
                  "min-w-0 flex-1 bg-transparent outline-none",
                  getFloatingPlaceholderClass(
                    Boolean(label),
                    alwaysFloatingLabel || Boolean(placeholder),
                  ),
                )}
              />
            </div>

            <div className="flex items-center gap-1">
              {currentValue.length > 0 && !disabled ? (
                <button
                  type="button"
                  tabIndex={-1}
                  {...{ [floatingFieldActionAttr]: "" }}
                  aria-label="Limpar todas as seleções"
                  title="Limpar todas as seleções (Esc com a lista fechada)"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={clearAll}
                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-muted"
                >
                  <X aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
                </button>
              ) : (
                <ChevronsUpDown
                  aria-hidden="true"
                  className="h-4 w-4 text-muted-foreground/70"
                />
              )}
            </div>
          </div>

          <Combobox.Portal container={portalContainer}>
            <Combobox.Positioner
              side="bottom"
              align="start"
              sideOffset={4}
              anchor={containerRef}
              positionMethod={dropdownPositionMethod}
              className={dropdownPositionerClasses}
            >
              <Combobox.Popup
                className={cn(
                  dropdownPopupClasses,
                  dropdownFitContent && dropdownPopupFitContentClasses,
                  showSelectAllButtons &&
                    (dropdownFitContent
                      ? multiSelectDropdownFitContentMinWidthClasses
                      : multiSelectDropdownMinWidthClasses),
                  dropdownClassName,
                )}
              >
                {showSelectAllButtons ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b px-2 py-1">
                    <Button
                      type="button"
                      variant="link"
                      size="xs"
                      tabIndex={-1}
                      className="px-1"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={selectAllFilteredOptions}
                    >
                      Selecionar todos
                    </Button>

                    <Button
                      type="button"
                      variant="link"
                      size="xs"
                      tabIndex={-1}
                      className="px-1"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={clearAllFromDropdown}
                    >
                      Limpar
                    </Button>
                  </div>
                ) : null}

                <Combobox.Status>
                  {isLoading ? (
                    <span className={dropdownStatusClasses}>
                      <Loader2
                        aria-hidden="true"
                        className={dropdownSpinnerClasses}
                      />
                      {loadingMessage}
                    </span>
                  ) : open && filteredOptions.length > 0 ? (
                    <span className="sr-only">
                      {getResultsAnnouncement(filteredOptions.length)}
                    </span>
                  ) : null}
                </Combobox.Status>
                <Combobox.Empty>
                  {!isLoading && filteredOptions.length === 0 ? (
                    <div className={dropdownEmptyClasses}>
                      {resolvedEmptyMessage}
                    </div>
                  ) : null}
                </Combobox.Empty>
                <Combobox.List
                  aria-busy={isLoading || undefined}
                  className={virtualized ? undefined : dropdownListClasses}
                >
                  {isLoading ? null : virtualized ? (
                    <div
                      ref={virtualScrollRef}
                      role="presentation"
                      className="max-h-60 overflow-auto"
                    >
                      {dropdownFitContent ? (
                        <DropdownContentSizer
                          labels={filteredOptions.map(
                            (option) => option.label,
                          )}
                        />
                      ) : null}
                      {filteredOptions.length === 0 ? null : (
                        <div
                          role="presentation"
                          className="relative w-full"
                          style={{ height: virtualTotalSize }}
                        >
                          {virtualItems.map((vi) => {
                            const option = filteredOptions[vi.index];
                            if (!option) return null;
                            return (
                              <React.Fragment key={vi.key}>
                                {renderRow(
                                  option,
                                  vi.index,
                                  virtualRowStyle(vi.start, itemHeight),
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    filteredOptions.map((option, index) =>
                      renderRow(option, index),
                    )
                  )}
                </Combobox.List>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>

          {label ? (
            <FloatingLabel
              htmlFor={inputId}
              required={required}
              data-has-value={hasValue}
              data-always-floating={
                alwaysFloatingLabel || Boolean(placeholder) ? true : undefined
              }
              className={labelClassName}
            >
              {label}
            </FloatingLabel>
          ) : null}
        </FloatingField>
      </Combobox.Root>
      </FloatingFieldWithMessages>
    );
  },
);

FloatingLabelMultiSelect.displayName = "FloatingLabelMultiSelect";

export { FloatingLabelMultiSelect };
