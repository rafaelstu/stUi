import { useLayoutEffect, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

type Entry = { key: string; type: "row" | "expanded" };

export function hasTableLayout(
  element: HTMLElement | null,
): element is HTMLElement {
  return Boolean(
    element?.isConnected && element.clientHeight > 0 && element.clientWidth > 0,
  );
}

export function useTableViewport(
  entries: Entry[],
  virtualized: boolean,
  estimateRowHeight: number,
  overscan: number,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const availableRef = useRef(false);
  const [available, setAvailable] = useState(false);
  const [activationRevision, setActivationRevision] = useState(0);

  // useVirtualizer devolve funções não memoizáveis; o projeto não usa React Compiler.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count: virtualized ? entries.length : 0,
    enabled: virtualized && available,
    getScrollElement: () => containerRef.current,
    getItemKey: (index) => entries[index]?.key ?? index,
    estimateSize: (index) =>
      entries[index]?.type === "expanded" ? 220 : estimateRowHeight,
    overscan,
  });

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    let frame: number | undefined;
    const update = () => {
      frame = undefined;
      const nextAvailable = hasTableLayout(element);
      if (mountedRef.current && nextAvailable && !availableRef.current) {
        setActivationRevision((current) => current + 1);
      }
      mountedRef.current = true;
      availableRef.current = nextAvailable;
      setAvailable(nextAvailable);
    };
    const scheduleUpdate = () => {
      if (frame === undefined) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(element);
    update();

    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    if (!available) return;
    const frame = requestAnimationFrame(() => {
      const element = containerRef.current;
      if (!hasTableLayout(element)) return;
      if (virtualized) {
        virtualizer.measure();
        virtualizer.scrollToOffset(0);
      } else {
        element.scrollTop = 0;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [activationRevision, available, virtualized, virtualizer]);

  const virtualRows = virtualized ? virtualizer.getVirtualItems() : [];
  const firstVirtualRow = virtualRows[0];
  const lastVirtualRow = virtualRows[virtualRows.length - 1];

  return {
    containerRef,
    virtualizer,
    virtualRows,
    available,
    activationRevision,
    topSpacer: firstVirtualRow?.start ?? 0,
    bottomSpacer: lastVirtualRow
      ? virtualizer.getTotalSize() - lastVirtualRow.end
      : 0,
  };
}
