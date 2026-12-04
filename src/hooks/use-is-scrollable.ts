import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * `true` quando o elemento tem rolagem vertical (conteúdo maior que a área).
 * Usado para tornar listas roláveis focáveis pelo teclado (`tabIndex={0}`)
 * só quando realmente rolam (WCAG 2.1.1 / regra `scrollable-region-focusable`).
 */
export function useIsScrollable(ref: RefObject<HTMLElement | null>): boolean {
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () =>
      setScrollable(element.scrollHeight > element.clientHeight + 1);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    for (const child of Array.from(element.children)) observer.observe(child);
    return () => observer.disconnect();
  });
  return scrollable;
}
