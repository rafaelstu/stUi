import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import {
  useVirtualizer,
  type Virtualizer,
} from "@tanstack/react-virtual";
import { cn } from "cn";
import { findPortalContainer } from "@/utils/portalContainer";

/**
 * Container do portal: dentro do Dialog/AlertDialog/Sheet quando o campo
 * estiver lá dentro (preserva stacking e focus trap), senão `undefined` (= body).
 * Resolve já na montagem (e de novo ao abrir): alguns popups do Base UI,
 * como o Select, montam o portal antes de abrir e não mudam de container depois.
 */
export function usePortalContainer(
  open: boolean,
  anchorRef: React.RefObject<HTMLElement | null>,
): HTMLElement | undefined {
  const [container, setContainer] = useState<HTMLElement | undefined>(undefined);

  useLayoutEffect(() => {
    setContainer(findPortalContainer(anchorRef.current));
  }, [open, anchorRef]);

  return container;
}

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [value, delay]);

  return debouncedValue;
}

/** Filtro local exato (single simples): sem normalize, igual ao atual. */
export function containsRaw(label: string, query: string): boolean {
  return String(label || "")
    .toLowerCase()
    .includes(String(query).toLowerCase());
}

export const dropdownPositionerClasses = "z-50";

/**
 * `fixed` em todos os dropdowns dos campos. Antes de posicionar, o Base UI
 * deixa o popup em `position: fixed` e mede com a estratégia do positioner.
 * Com o padrão `absolute`, dentro de um Dialog/Sheet (portal no dialog, que é
 * `fixed`) a primeira coordenada sai relativa à viewport e é aplicada
 * relativa ao dialog: o popup aparece deslocado por um frame, e o
 * `scrollIntoView` do item marcado rola o dialog de lado. Com `fixed`, as
 * duas medidas usam a mesma referência.
 */
export const dropdownPositionMethod = "fixed";

export const dropdownPopupClasses =
  "z-50 w-[var(--anchor-width)] min-w-0 max-w-[80vw] overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-lg md:max-w-[50vw]";

/**
 * Popup com largura do conteúdo (nunca menor que o campo), limitada à
 * viewport: 90vw no mobile e 80vw em telas md+.
 */
export const dropdownPopupFitContentClasses =
  "w-max min-w-[var(--anchor-width)] max-w-[90vw] md:max-w-[80vw]";

/** Largura mínima do popup do multiselect para caber os botões de ação. */
export const multiSelectDropdownMinWidthClasses = "min-w-[min(16rem,80vw)]";

/** Mesma largura mínima, preservando também a largura do campo quando maior. */
export const multiSelectDropdownFitContentMinWidthClasses =
  "min-w-[max(var(--anchor-width),min(16rem,80vw))]";

/**
 * Sizer invisível usado em listas virtualizadas: as linhas são absolutas e
 * não contribuem para o max-content do popup, então uma cópia simples dos
 * labels garante que o dropdown ainda cresça até o conteúdo.
 */
export function DropdownContentSizer({
  labels,
}: {
  labels: readonly string[];
}) {
  if (labels.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="invisible h-0 overflow-hidden pl-3 pr-10 text-sm whitespace-pre"
    >
      {labels.join("\n")}
    </div>
  );
}

export const dropdownListClasses = "max-h-60 overflow-auto py-1";

/** Ícone giratório de carregamento (respeita `prefers-reduced-motion`). */
export const dropdownSpinnerClasses =
  "mr-2 h-4 w-4 animate-spin motion-reduce:animate-none";

/**
 * Texto anunciado (via `Combobox.Status`/`Autocomplete.Status`, que são
 * regiões `aria-live`) com a quantidade de opções disponíveis.
 */
export function getResultsAnnouncement(
  count: number,
  hasMore = false,
): string {
  if (count <= 0) return "Nenhuma opção encontrada";
  const base =
    count === 1 ? "1 opção disponível" : `${count} opções disponíveis`;
  return hasMore ? `${base}; role a lista para carregar mais` : base;
}

/** Texto (pt-BR) com o resumo das opções selecionadas de um multiselect. */
export function getSelectionSummary(labels: readonly string[]): string {
  if (labels.length === 0) return "Nenhuma opção selecionada";
  const count =
    labels.length === 1 ? "1 selecionada" : `${labels.length} selecionadas`;
  return `${count}: ${labels.join(", ")}`;
}

export const dropdownItemClasses = cn(
  "flex cursor-pointer items-center justify-between gap-2 truncate px-3 py-2 text-sm transition-colors select-none motion-reduce:transition-none",
  "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground/50 data-[disabled]:opacity-60",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  // Base UI 1.8.0 não pula aria-disabled na navegação (disabledIndices fixo);
  // seleção continua bloqueada, e aqui o highlight nunca "acende" o disabled.
  "[&[data-disabled][data-highlighted]]:bg-transparent [&[data-disabled][data-highlighted]]:text-muted-foreground/50",
);

export const dropdownSelectedClasses =
  "bg-primary/10 font-medium text-foreground";

export const dropdownEmptyClasses =
  "cursor-default px-3 py-2 text-center text-sm text-muted-foreground";

export const dropdownStatusClasses =
  "flex cursor-default items-center justify-center px-3 py-2 text-sm text-muted-foreground";

export type VirtualRowStyle = CSSProperties;

export function useFixedVirtualizer(
  count: number,
  itemHeight: number,
  overscan = 20,
) {
  // O scroll container monta junto com o popup (portal), depois do hook.
  // Guardar o elemento no estado garante um re-render após o attach,
  // então o _willUpdate do virtualizer enxerga o elemento.
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);

  const attachRef = useCallback((node: HTMLDivElement | null) => {
    setScrollEl((prev) => (prev === node ? prev : node));
  }, []);

  // useVirtualizer devolve funções não memoizáveis; o projeto não usa React Compiler.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => scrollEl,
    estimateSize: () => itemHeight,
    overscan,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  return { scrollRef: attachRef, virtualizer, virtualItems, totalSize };
}

/**
 * Espelha o exemplo oficial de virtualização do Base UI:
 * só faz scroll programático em navegação por teclado (ou reason none).
 */
export function syncVirtualizerHighlight(
  virtualizer: Virtualizer<HTMLDivElement, Element> | null,
  index: number | undefined,
  reason: string | undefined,
  count: number,
) {
  if (!virtualizer || index === undefined || index < 0) return;
  const isStart = index === 0;
  const isEnd = index === count - 1;
  const shouldScroll =
    reason === "none" || (reason === "keyboard" && (isStart || isEnd));
  if (!shouldScroll) return;
  queueMicrotask(() => {
    virtualizer.scrollToIndex(index, { align: isEnd ? "start" : "end" });
  });
}

export function virtualRowStyle(
  start: number,
  itemHeight: number,
): VirtualRowStyle {
  return {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: itemHeight,
    transform: `translateY(${start}px)`,
  };
}
