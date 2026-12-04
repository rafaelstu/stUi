import { useId } from "react";
import type { ReactNode, Ref } from "react";
import { cn } from "cn";
import type { StChartDataTable } from "./chart-a11y";

export interface StChartFrameProps {
  /** Nome acessível do `role="img"`. */
  label: string;
  /** Id de um título visível; tem prioridade sobre `label`. */
  labelledBy?: string;
  /** Descrição textual (ligada por `aria-describedby`). */
  description?: string;
  loading?: boolean;
  loadingText?: string;
  /** Mostra `emptyText` sobre o gráfico. */
  empty?: boolean;
  emptyText?: ReactNode;
  /** Tabela `sr-only` com os dados. `null` = sem tabela. */
  table?: StChartDataTable | null;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/**
 * Container acessível dos gráficos: `role="img"` com nome e descrição,
 * região de status para o carregamento, mensagem de "sem dados" e uma
 * tabela visualmente oculta como alternativa ao canvas/SVG.
 */
export function StChartFrame({
  label,
  labelledBy,
  description,
  loading = false,
  loadingText = "Carregando gráfico…",
  empty = false,
  emptyText = "Sem dados para exibir.",
  table,
  className,
  ref,
  children,
}: StChartFrameProps) {
  const descriptionId = useId();
  const showEmpty = empty && !loading;
  return (
    <div
      ref={ref}
      data-slot="st-chart"
      className={cn("relative w-full min-w-0", className)}
      aria-busy={loading || undefined}
    >
      <div
        role="img"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        aria-describedby={description ? descriptionId : undefined}
        data-slot="st-chart-canvas"
      >
        {children}
      </div>
      {description ? (
        // `hidden`: o texto só é exposto pelo `aria-describedby`, sem ser
        // lido de novo na navegação linear.
        <span id={descriptionId} hidden>
          {description}
        </span>
      ) : null}
      {/* Região viva sempre montada: o anúncio funciona na troca de estado. */}
      <span role="status" className="sr-only">
        {loading ? loadingText : ""}
      </span>
      {showEmpty ? (
        <div
          data-slot="st-chart-empty"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground"
        >
          {emptyText}
        </div>
      ) : null}
      {table && !loading && !showEmpty ? (
        <table className="sr-only" data-slot="st-chart-table">
          <caption>{table.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{table.rowHeader}</th>
              {table.columns.map((column, index) => (
                <th key={`${index}-${column}`} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={`${rowIndex}-${row.header}`}>
                <th scope="row">{row.header}</th>
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
