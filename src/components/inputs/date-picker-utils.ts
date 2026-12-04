import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefCallback,
} from "react";

// Peças internas compartilhadas pelos campos de data/hora. Não entram no barrel.

/** Combina a ref interna do campo com a ref encaminhada pelo consumidor. */
export function useMergedRef<T>(
  ...refs: Array<Ref<T> | undefined>
): RefCallback<T> {
  const refsRef = useRef(refs);
  useLayoutEffect(() => {
    refsRef.current = refs;
  });
  return useCallback((node: T | null) => {
    for (const ref of refsRef.current) assignRef(ref, node);
  }, []);
}

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) Reflect.set(ref, "current", node);
}

/** Junta ids para `aria-describedby`, ignorando vazios. */
export function joinIds(...ids: Array<string | false | null | undefined>) {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

/** Rótulo em texto puro para compor nomes acessíveis (`Selecionar <label>`). */
export function labelText(label: ReactNode, fallback: string): string {
  return typeof label === "string" || typeof label === "number"
    ? String(label)
    : fallback;
}

/** Respeita `prefers-reduced-motion` para rolagens animadas. */
export function scrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined" || !window.matchMedia) return "smooth";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

// ---------------------------------------------------------------------------
// Navegação por teclado em grades de períodos (meses, quadrimestres)
// ---------------------------------------------------------------------------

type PeriodGridNavigationOptions = {
  /** Índice absoluto do item que tem o foco "roving" (tabIndex 0). */
  focusIndex: number;
  setFocusIndex: (index: number) => void;
  /** Quantidade de itens por ano (12 meses, 3 quadrimestres). */
  perYear: number;
  /** Colunas da grade (para ↑/↓ e Home/End). */
  columns: number;
  /** Limites absolutos (inclusivos) para onde o foco pode ir. */
  minIndex?: number | null;
  maxIndex?: number | null;
  /** Chamado quando o foco precisa ir para um ano fora da visão. */
  ensureVisible?: (index: number) => void;
};

/**
 * Teclado no padrão de grade do WAI-ARIA APG (como o calendário de dias):
 * ←/→ item anterior/seguinte, ↑/↓ linha anterior/seguinte, Home/End início
 * e fim da linha, PageUp/PageDown ano anterior/seguinte. Enter/Espaço ficam
 * com o `<button>` nativo. Os itens recebem `data-period-index`.
 */
export function usePeriodGridNavigation({
  focusIndex,
  setFocusIndex,
  perYear,
  columns,
  minIndex = null,
  maxIndex = null,
  ensureVisible,
}: PeriodGridNavigationOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pendingFocusRef = useRef(false);

  useEffect(() => {
    if (!pendingFocusRef.current) return;
    pendingFocusRef.current = false;
    containerRef.current
      ?.querySelector<HTMLElement>(`[data-period-index="${focusIndex}"]`)
      ?.focus();
  });

  const onKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    const posInYear = ((index % perYear) + perYear) % perYear;
    const col = posInYear % columns;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = index - 1;
        break;
      case "ArrowRight":
        next = index + 1;
        break;
      case "ArrowUp":
        next = index - columns;
        break;
      case "ArrowDown":
        next = index + columns;
        break;
      case "Home":
        next = index - col;
        break;
      case "End":
        next = index + (columns - 1 - col);
        break;
      case "PageUp":
        next = index - perYear;
        break;
      case "PageDown":
        next = index + perYear;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (minIndex !== null && next < minIndex) next = minIndex;
    if (maxIndex !== null && next > maxIndex) next = maxIndex;
    if (next === index) return;
    pendingFocusRef.current = true;
    ensureVisible?.(next);
    setFocusIndex(next);
  };

  return { containerRef, onKeyDown };
}

/** Nomes dos meses em pt-BR (`long` → "Janeiro", `short` → "jan"). */
export function monthNames(style: "long" | "short"): string[] {
  const formatter = new Intl.DateTimeFormat("pt-BR", { month: style });
  return Array.from({ length: 12 }, (_, month) => {
    const name = formatter.format(new Date(2000, month, 1)).replace(".", "");
    return style === "long" ? name.charAt(0).toUpperCase() + name.slice(1) : name;
  });
}
