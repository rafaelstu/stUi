import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Pequenos blocos de layout reutilizáveis dentro das seções de demo.
 * Mantenha-os simples: o foco é o componente demonstrado.
 */

export function DemoRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {children}
    </div>
  );
}

export function DemoGrid({
  children,
  cols = 3,
  className,
}: {
  children: ReactNode;
  cols?: 1 | 2 | 3 | 4;
  className?: string;
}) {
  const colClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
  }[cols];
  return <div className={cn("grid gap-4", colClass, className)}>{children}</div>;
}

/** Rótulo pequeno acima de uma variação dentro de uma seção. */
export function DemoItem({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

/** Mostra o último valor/evento emitido por um componente controlado. */
export function DemoValue({
  label = "Valor",
  value,
}: {
  label?: string;
  value: unknown;
}) {
  const text =
    typeof value === "string" ? value : JSON.stringify(value, dateReplacer, 2);
  return (
    <div className="rounded-md border border-dashed bg-muted/40 p-2 text-xs">
      <span className="font-medium text-muted-foreground">{label}: </span>
      <code className="break-all whitespace-pre-wrap">{text ?? "—"}</code>
    </div>
  );
}

function dateReplacer(_key: string, value: unknown) {
  return value instanceof Date ? value.toISOString() : value;
}

/** Log simples de eventos para demos interativas. */
export function useDemoLog(max = 5) {
  const [entries, setEntries] = useState<string[]>([]);
  const log = (entry: string) =>
    setEntries((prev) =>
      [`${new Date().toLocaleTimeString("pt-BR")} — ${entry}`, ...prev].slice(0, max),
    );
  const view = (
    <div
      className="min-h-16 rounded-md border border-dashed bg-muted/40 p-2 font-mono text-xs"
      aria-live="polite"
      aria-label="Log de eventos"
    >
      {entries.length === 0 ? (
        <span className="text-muted-foreground">Interaja para ver eventos…</span>
      ) : (
        entries.map((e, i) => <div key={i}>{e}</div>)
      )}
    </div>
  );
  return { log, view, entries };
}
