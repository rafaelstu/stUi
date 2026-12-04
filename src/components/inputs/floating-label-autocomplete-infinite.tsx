import React, {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useCallback,
  useMemo,
} from "react";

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
  floatingInvalidWithinClasses,
  getFloatingPlaceholderClass,
} from "./floating-field.styles";
import { Check, Loader2, ChevronsUpDown, X } from "lucide-react";
import { jumpFocus } from "@/utils/focusHelper";
import { normalize } from "@/utils/normalizer";
import { useRenderSync } from "@/hooks/useRenderSync";
import type { AutocompleteOption } from "./floating-label-autocomplete";
import {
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
  usePortalContainer,
} from "./autocomplete-shared";

export type FloatingLabelAutocompleteInfiniteProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "onChange" | "value"
> &
  FloatingFieldMessageProps & {
  id?: string;
  label?: React.ReactNode;
  value?: string | number | Record<string, unknown> | null;
  onChange?: (value: string | number | Record<string, unknown> | null) => void;
  options?: (string | AutocompleteOption)[];
  onLoadMore?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  isLoading?: boolean;
  onSearchChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  filterOptions?: boolean;
  returnObject?: boolean;
  allowFreeText?: boolean;
  /** Mensagem customizada de "não encontrado". Aceita string ou JSX/TSX. */
  customNotFoundMessage?: React.ReactNode;
  /** Alias para `customNotFoundMessage` (mesmo comportamento). */
  emptyMessage?: React.ReactNode;
  numeric?: boolean;
  alpha?: boolean;
  alphanumeric?: boolean;
  customMask?: ((val: string) => string) | null;
  getDisplayValue?: ((option: AutocompleteOption) => string) | null;
  className?: string;
  searchValue?: string;
  placeholder?: string;
  labelClassName?: string;
  alwaysFloatingLabel?: boolean;
  dropdownClassName?: string;
  /** Faz o dropdown crescer conforme o conteúdo, até 90vw (80vw em md). */
  dropdownFitContent?: boolean;
  jumpFocusOnSelect?: boolean;
  deselectOnSelect?: boolean;
  listTagItem?: ((option: Record<string, unknown>) => React.ReactNode) | null;
  uppercase?: boolean;
  /**
   * Com `true`, Esc limpa o valor imediatamente (mesmo com a lista aberta).
   * Padrão (APG): o 1º Esc fecha a lista e o 2º (lista fechada) limpa.
   */
  activeClearUseEsc?: boolean;
  clearable?: boolean;
  notched?: boolean;
  /** Texto exibido/anunciado no carregamento inicial. Padrão: "Carregando...". */
  loadingMessage?: React.ReactNode;
  /** Texto exibido/anunciado ao carregar a próxima página. */
  loadingMoreMessage?: React.ReactNode;
};

const FloatingLabelAutocompleteInfinite = forwardRef<
  HTMLInputElement,
  FloatingLabelAutocompleteInfiniteProps
>(
  (
    {
      id,
      label,
      value = null,
      onChange,
      options = [],
      onLoadMore,
      hasNextPage = false,
      isFetchingNextPage = false,
      isLoading = false,
      onSearchChange,
      onOpenChange,
      filterOptions = false,
      returnObject = false,
      allowFreeText = false,
      customNotFoundMessage,
      emptyMessage,
      numeric = false,
      alpha = false,
      alphanumeric = false,
      customMask = null,
      getDisplayValue = null,
      className,
      searchValue,
      placeholder = "",
      labelClassName,
      alwaysFloatingLabel = false,
      dropdownClassName,
      dropdownFitContent = false,
      jumpFocusOnSelect = true,
      deselectOnSelect = true,
      listTagItem = null,
      uppercase = false,
      activeClearUseEsc = false,
      clearable = true,
      notched = false,
      loadingMessage = "Carregando...",
      loadingMoreMessage = "Carregando mais...",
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
    const legendId = `${fieldId}-legenda`;
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );
    const observerRef = useRef<HTMLDivElement>(null);
    // O conteúdo do portal (lista + sentinela) pode montar DEPOIS do efeito
    // de `open` (mesmo padrão do `useFixedVirtualizer` no shared): guardar o
    // elemento no estado garante um re-render pós-attach, então o efeito do
    // observer sempre enxerga a sentinela montada.
    const [sentinelEl, setSentinelEl] = useState<HTMLDivElement | null>(null);
    const prevValueRef = useRef<typeof value>(value);
    const deselectRef = useRef(false);
    const suppressInputChangeRef = useRef(false);
    const highlightedRef = useRef<AutocompleteOption | null>(null);

    const portalContainer = usePortalContainer(open, containerRef);

    const setOpenState = useCallback(
      (next: boolean) => {
        setOpen(next);
        onOpenChange?.(next);
      },
      [onOpenChange],
    );

    const normalizeValue = useCallback((val: unknown): string | null => {
      if (val === null || val === undefined || val === "") return null;
      return String(val).replace(/^0+/, "") || "0";
    }, []);

    const normalizedOptions = useMemo<AutocompleteOption[]>(
      () =>
        (options || []).map((opt) =>
          typeof opt === "string" ? { value: opt, label: opt } : { ...opt },
        ),
      [options],
    );

    const visibleOptions = useMemo(
      () =>
        filterOptions && isTyping && inputValue.trim()
          ? normalizedOptions.filter((option) =>
              normalize(option.label).includes(normalize(inputValue.trim())),
            )
          : normalizedOptions,
      [filterOptions, inputValue, isTyping, normalizedOptions],
    );

    const resolvedOption = useMemo<AutocompleteOption | null>(() => {
      const isEmpty =
        value === null ||
        value === undefined ||
        value === "" ||
        (typeof value === "object" && Object.keys(value).length === 0);

      if (isEmpty) return null;

      let lookupVal: unknown = null;
      if (typeof value === "object") {
        const obj = value as Record<string, unknown>;
        lookupVal =
          obj.value ??
          obj.id ??
          obj.idcid ??
          obj.idprocedimento ??
          obj.label ??
          null;
      } else {
        lookupVal = value;
      }

      if (lookupVal === null || lookupVal === undefined || lookupVal === "") {
        return null;
      }

      const normalizedLookup = normalizeValue(lookupVal);
      if (normalizedLookup === null) return null;

      return (
        normalizedOptions.find(
          (opt) => normalizeValue(opt.value) === normalizedLookup,
        ) || null
      );
    }, [value, normalizedOptions, normalizeValue]);

    useEffect(() => {
      if (value !== prevValueRef.current) {
        prevValueRef.current = value;
        setIsTyping(false);
      }
    }, [value]);

    useRenderSync(
      [value, resolvedOption, isTyping, getDisplayValue, searchValue],
      () => {
        if (isTyping) return;

        const isEmpty =
          value === null ||
          value === undefined ||
          value === "" ||
          (typeof value === "object" && Object.keys(value).length === 0);

        if (isEmpty) {
          setInputValue("");
          return;
        }

        if (resolvedOption) {
          const displayValue = getDisplayValue
            ? getDisplayValue(resolvedOption)
            : resolvedOption.label;
          setInputValue(displayValue);
        } else {
          if (typeof value === "object" && value !== null) {
            const obj = value as Record<string, unknown>;
            const objLabel = obj.label || obj.value || "";
            setInputValue(String(objLabel));
          } else {
            setInputValue(String(value));
          }
        }
      },
      true,
    );

    const applyInputMask = useCallback(
      (val: string): string => {
        let maskedValue = val;
        if (typeof customMask === "function") {
          maskedValue = customMask(maskedValue);
        } else if (numeric) {
          maskedValue = String(maskedValue || "").replace(/\D/g, "");
          if (props.maxLength && typeof props.maxLength === "number") {
            maskedValue = maskedValue.slice(0, props.maxLength);
          }
        } else if (alpha) {
          maskedValue = String(maskedValue || "").replace(
            /[^a-zA-ZÀ-ÿ\s]/g,
            "",
          );
        } else if (alphanumeric) {
          maskedValue = String(maskedValue || "").replace(
            /[^a-zA-Z0-9À-ÿ\s]/g,
            "",
          );
        }
        if (uppercase) {
          maskedValue = String(maskedValue || "").toUpperCase();
        }
        return maskedValue;
      },
      [customMask, numeric, alpha, alphanumeric, props.maxLength, uppercase],
    );

    const handleClear = useCallback(
      (
        e?:
          | React.MouseEvent<HTMLButtonElement>
          | React.KeyboardEvent<HTMLInputElement>
          | KeyboardEvent,
      ) => {
        e?.preventDefault();

        setIsTyping(false);
        setInputValue("");
        setOpenState(true);

        if (onChange) onChange(returnObject ? null : "");
        if (onSearchChange) onSearchChange("");

        setTimeout(() => inputRef.current?.focus(), 0);
      },
      [onChange, onSearchChange, returnObject, setOpenState],
    );

    const hasTypedValue =
      typeof inputValue === "string" && inputValue.trim() !== "";

    const handleSelectOption = useCallback(
      (option: AutocompleteOption) => {
        if (option.disabled) return;

        const isAlreadySelected =
          resolvedOption &&
          normalizeValue(resolvedOption.value) === normalizeValue(option.value);

        if (isAlreadySelected && deselectOnSelect) {
          if (onChange) onChange(returnObject ? null : "");
          setInputValue("");
          setIsTyping(false);
          deselectRef.current = true;
          setOpenState(true);
          setTimeout(() => inputRef.current?.focus(), 0);
          return;
        }

        if (isAlreadySelected) {
          setIsTyping(false);
          setOpenState(false);
          return;
        }

        const nextValue = returnObject ? option : option.value;
        if (onChange) {
          onChange(nextValue as string | number | Record<string, unknown>);
        }

        setIsTyping(false);

        const displayValue = getDisplayValue
          ? getDisplayValue(option)
          : option.label;

        setInputValue(displayValue);
        setOpenState(false);
      },
      [
        onChange,
        returnObject,
        resolvedOption,
        deselectOnSelect,
        getDisplayValue,
        normalizeValue,
        setOpenState,
      ],
    );

    const handleInputChange = (v: string) => {
      const masked = applyInputMask(v);

      setInputValue(masked);
      setIsTyping(true);
      setOpenState(true);

      if (onSearchChange) {
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
        searchDebounceRef.current = setTimeout(
          () => onSearchChange(masked),
          300,
        );
      }

      if (masked === "") {
        setIsTyping(false);
        if (onChange) onChange(returnObject ? null : "");
      }
    };

    const handleInputValueChange = (next: string, reason?: string) => {
      if (reason === "item-press" || suppressInputChangeRef.current) {
        suppressInputChangeRef.current = false;
        return;
      }
      if (props.disabled) return;
      // Escape com a lista fechada (padrão APG): limpa sem reabrir a lista.
      if (reason === "escape-key" && next === "") {
        if (!clearable && !activeClearUseEsc) return;
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
        setIsTyping(false);
        setInputValue("");
        if (onChange) onChange(returnObject ? null : "");
        if (onSearchChange) onSearchChange("");
        return;
      }
      handleInputChange(next);
    };

    const commitCustomValue = (str: string) => {
      const trimmed = (str || "").trim();

      if (!trimmed) {
        if (onChange) onChange(returnObject ? null : "");
        setIsTyping(false);
        setOpenState(false);
        return;
      }

      const selectMatch = (match: AutocompleteOption) => {
        const isAlreadySelected =
          resolvedOption &&
          normalizeValue(resolvedOption.value) === normalizeValue(match.value);

        if (!isAlreadySelected) {
          const nextValue = returnObject ? match : match.value;
          if (onChange) onChange(nextValue as string | Record<string, unknown>);
        }

        setIsTyping(false);

        const displayValue = getDisplayValue
          ? getDisplayValue(match)
          : match.label;
        setInputValue(displayValue);
        setOpenState(false);
      };

      const exactMatch = normalizedOptions.find(
        (opt) =>
          !opt.disabled &&
          (String(opt.label).toLowerCase() === trimmed.toLowerCase() ||
            normalizeValue(opt.value) === normalizeValue(trimmed)),
      );

      if (exactMatch) {
        selectMatch(exactMatch);
        return;
      }

      const q = trimmed.toLowerCase();
      const currentMatches = normalizedOptions.filter(
        (opt) =>
          !opt.disabled &&
          String(opt.label || "")
            .toLowerCase()
            .includes(q),
      );

      if (currentMatches.length === 1) {
        selectMatch(currentMatches[0]);
        return;
      }

      if (allowFreeText) {
        if (onChange) {
          onChange(
            returnObject
              ? { value: trimmed, label: trimmed, __custom: true }
              : trimmed,
          );
        }
        setIsTyping(false);
        setInputValue(trimmed);
        setOpenState(false);
      } else {
        setInputValue("");
        if (onChange) onChange(returnObject ? null : "");
        setIsTyping(false);
        setOpenState(false);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (isTyping) {
        commitCustomValue(inputValue);
      }
      setOpenState(false);

      if (props.onBlur) {
        props.onBlur(e);
      }
    };

    const handleOpenChange = (nextOpen: boolean, reason?: string) => {
      if (!nextOpen && reason === "item-press" && deselectRef.current) {
        deselectRef.current = false;
        return;
      }
      deselectRef.current = false;
      if (!nextOpen && reason === "escape-key") {
        if (activeClearUseEsc) {
          handleClear();
          return;
        }
        // 1º Esc: fecha a lista e descarta o texto digitado (volta ao valor).
        setIsTyping(false);
      }
      setOpenState(nextOpen);
    };

    const selectAndFocus = (option: AutocompleteOption) => {
      if (option.disabled) return;
      suppressInputChangeRef.current = true;
      const wasSelected =
        !!resolvedOption &&
        normalizeValue(resolvedOption.value) === normalizeValue(option.value);
      handleSelectOption(option);
      if (!wasSelected && jumpFocusOnSelect) {
        setTimeout(() => jumpFocus(1));
      }
    };

    const sentinelRef = useCallback((node: HTMLDivElement | null) => {
      observerRef.current = node;
      setSentinelEl((prev) => (prev === node ? prev : node));
    }, []);

    useEffect(() => {
      if (!open || !sentinelEl) return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
            if (onLoadMore) onLoadMore();
          }
        },
        { root: listRef.current, rootMargin: "50px", threshold: 1.0 },
      );

      observer.observe(sentinelEl);

      return () => {
        observer.disconnect();
      };
    }, [open, sentinelEl, hasNextPage, isFetchingNextPage, onLoadMore]);

    const hasRawValue =
      value !== null &&
      value !== undefined &&
      value !== "" &&
      !(typeof value === "object" && Object.keys(value).length === 0);
    const hasValue = hasRawValue || resolvedOption !== null || hasTypedValue;
    const showInitialLoading = isLoading && visibleOptions.length === 0;
    const showLoadingMore =
      isFetchingNextPage && !showInitialLoading && visibleOptions.length > 0;

    const resolvedEmptyMessage =
      customNotFoundMessage ??
      emptyMessage ??
      (allowFreeText
        ? "Pressione Enter ou saia do campo para usar este valor"
        : "Nenhuma opção encontrada");

    const inputClasses = cn(
      "peer flex h-9 w-full truncate rounded-md border bg-transparent px-3 py-1 pr-8 text-sm shadow-sm transition-all duration-200 motion-reduce:transition-none focus:outline-none",
      getFloatingPlaceholderClass(
        Boolean(label),
        alwaysFloatingLabel || Boolean(placeholder),
      ),
      !open && "border-input",
      "focus:border-primary focus:ring-2 focus:ring-primary",
      open && "border-primary ring-2 ring-primary",
      floatingInvalidClasses,
      className,
    );

    const hasOwnName =
      props["aria-label"] !== undefined ||
      props["aria-labelledby"] !== undefined;

    const resultsAnnouncement = !open
      ? ""
      : showInitialLoading
        ? ""
        : showLoadingMore
          ? typeof loadingMoreMessage === "string"
            ? loadingMoreMessage
            : "Carregando mais opções"
          : visibleOptions.length > 0
            ? getResultsAnnouncement(visibleOptions.length, hasNextPage)
            : "";

    const mergeRef = (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (ref) {
        if (typeof ref === "function") ref(el);
        else ref.current = el;
      }
    };

    const inputNode = (
      <Autocomplete.Input
        {...(props as React.ComponentPropsWithoutRef<"input">)}
        autoComplete="off"
        id={fieldId}
        required={required}
        aria-required={required || undefined}
        aria-describedby={a11y.describedBy}
        aria-invalid={a11y.ariaInvalid}
        // No modo `notched` o texto fica num <legend>, que não nomeia o input.
        aria-labelledby={
          notched && label && !hasOwnName ? legendId : props["aria-labelledby"]
        }
        ref={mergeRef}
        placeholder={placeholder || " "}
        value={inputValue}
        onFocus={(e) => {
          setOpenState(true);
          if (props.onFocus) props.onFocus(e);
        }}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          props.onKeyDown?.(e);
          if (e.defaultPrevented) return;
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
            setOpenState(false);
          }
        }}
        className={notched ? undefined : inputClasses}
      />
    );

    return (
      <FloatingFieldWithMessages
        show={a11y.showMessages}
        messages={a11y.messages}
      >
      <Autocomplete.Root
        id={fieldId}
        items={normalizedOptions}
        filteredItems={visibleOptions}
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
        onItemHighlighted={(item, details) => {
          highlightedRef.current =
            (item as AutocompleteOption | undefined) ?? null;
          void details;
        }}
        mode="list"
        autoHighlight
        disabled={props.disabled}
      >
        <FloatingField ref={containerRef}>
          {notched ? (
            <fieldset
              className={cn(
                "h-10 min-w-0 rounded-md border px-2 transition-all duration-200",
                !open && "border-input",
                "focus-within:border-primary",
                open && "border-primary",
                props.disabled && "cursor-not-allowed opacity-50",
                floatingInvalidWithinClasses,
                className,
              )}
            >
              {label ? (
                <legend
                  id={legendId}
                  className={cn(
                    "px-1 text-xs leading-none text-muted-foreground",
                    labelClassName,
                  )}
                >
                  {required ? (
                    <>
                      {label}{" "}
                      <span aria-hidden="true" className="text-red-600 dark:text-red-400">
                        *
                      </span>
                    </>
                  ) : (
                    label
                  )}
                </legend>
              ) : null}
              {React.cloneElement(inputNode, {
                className:
                  "h-6 border-0 bg-transparent px-1 py-0 pr-8 truncate shadow-none focus-visible:ring-0",
              })}
            </fieldset>
          ) : (
            inputNode
          )}

          <div
            className={`${notched ? "-translate-y-1/3" : "-translate-y-1/2"} absolute top-1/2 right-3 flex items-center`}
          >
            {hasValue && clearable && !props.disabled ? (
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
                className="h-4 w-4 text-muted-foreground/70"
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
                  {showInitialLoading ? (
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
                  {!showInitialLoading &&
                  visibleOptions.length === 0 &&
                  !isLoading ? (
                    <div className={dropdownEmptyClasses}>
                      {resolvedEmptyMessage}
                    </div>
                  ) : null}
                </Autocomplete.Empty>
                <Autocomplete.List
                  ref={listRef}
                  aria-busy={isLoading || isFetchingNextPage || undefined}
                  className={dropdownListClasses}
                >
                  {showInitialLoading ? null : (
                    <>
                      {visibleOptions.map((opt, idx) => {
                        const isSelected =
                          resolvedOption &&
                          normalizeValue(opt.value) ===
                            normalizeValue(resolvedOption.value);

                        return (
                          <Autocomplete.Item
                            key={opt.value + "-" + idx}
                            value={opt}
                            disabled={opt.disabled}
                            aria-selected={Boolean(isSelected)}
                            onClick={() => selectAndFocus(opt)}
                            className={cn(
                              dropdownItemClasses,
                              isSelected && dropdownSelectedClasses,
                            )}
                          >
                            <div className="flex flex-1 items-center gap-2 truncate">
                              {listTagItem ? (
                                <div className="flex shrink-0 items-center gap-1">
                                  {listTagItem(opt)}
                                </div>
                              ) : null}
                              <span className="truncate text-left">
                                {opt.label}
                              </span>
                            </div>
                            {isSelected ? (
                              <Check
                                aria-hidden="true"
                                className="ml-2 h-4 w-4 shrink-0"
                              />
                            ) : null}
                          </Autocomplete.Item>
                        );
                      })}

                      {showLoadingMore ? (
                        // Visual apenas: o anúncio sai pelo Autocomplete.Status.
                        <div aria-hidden="true" className={dropdownStatusClasses}>
                          <Loader2 className={dropdownSpinnerClasses} />
                          {loadingMoreMessage}
                        </div>
                      ) : null}

                      <div
                        ref={sentinelRef}
                        className="h-px w-full bg-transparent"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </Autocomplete.List>
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>

          {!notched ? (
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
          ) : null}
        </FloatingField>
      </Autocomplete.Root>
      </FloatingFieldWithMessages>
    );
  },
);

FloatingLabelAutocompleteInfinite.displayName =
  "FloatingLabelAutocompleteInfinite";

export { FloatingLabelAutocompleteInfinite };
