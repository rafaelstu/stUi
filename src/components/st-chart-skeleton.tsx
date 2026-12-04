import { cn } from "cn";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface StChartSkeletonProps {
  /** Quantidade de barras do placeholder. Padrão = 7. */
  bars?: number;
  /** Direção das barras. Padrão = "vertical". */
  orientation?: "vertical" | "horizontal";
  /** Exibe o cabeçalho (título + ação). Padrão = true. */
  showTitle?: boolean;
  /** Exibe a linha do eixo + ticks. Padrão = true. */
  showAxis?: boolean;
  /** Exibe a linha de legenda. Padrão = false. */
  showLegend?: boolean;
  /** Altura da área do gráfico. Padrão = "h-55" (≈220px). */
  chartHeightClass?: string;
  /** Desliga o `animate-pulse`. Padrão = false (animado). */
  static?: boolean;
  className?: string;
  barClassName?: string;
  headerClassName?: string;
  /** Texto acessível do `role="status"`. */
  ariaLabel?: string;
  /**
   * Remove `role="status"`/rótulo e esconde o skeleton da árvore de
   * acessibilidade — use quando um container pai já anuncia o carregamento
   * (ex.: dentro do `StPageSkeleton`). Padrão = false.
   */
  decorative?: boolean;
}

/** Alturas determinísticas para o placeholder não "pular" entre renders. */
const BAR_PATTERN = [62, 38, 78, 52, 88, 44, 70, 58, 82, 34, 66, 48];

function barSize(index: number): number {
  return BAR_PATTERN[index % BAR_PATTERN.length] ?? 50;
}

/**
 * Skeleton de gráfico em estilo barras, genérico para qualquer tipo
 * de gráfico (barra, linha, donut): ocupa o mesmo espaço do gráfico
 * real durante o carregamento, evitando layout shift.
 */
export const StChartSkeleton = ({
  bars = 7,
  orientation = "vertical",
  showTitle = true,
  showAxis = true,
  showLegend = false,
  chartHeightClass = "h-55",
  static: isStatic = false,
  className,
  barClassName,
  headerClassName,
  ariaLabel = "Carregando gráfico...",
  decorative = false,
}: StChartSkeletonProps) => {
  const count = Number.isFinite(bars) ? Math.max(0, Math.floor(bars)) : 0;
  // O `Skeleton` base já pulsa; `animate-none` (via tailwind-merge) o desliga.
  const pulse = isStatic ? "animate-none" : undefined;

  return (
    <Card
      role={decorative ? undefined : "status"}
      aria-label={decorative ? undefined : ariaLabel}
      aria-busy={decorative ? undefined : true}
      aria-hidden={decorative || undefined}
      data-slot="st-chart-skeleton"
      data-orientation={orientation}
      className={cn("p-5 shadow-sm", className)}
    >
      {decorative ? null : <span className="sr-only">{ariaLabel}</span>}
      {showTitle ? (
        <div
          aria-hidden="true"
          className={cn("flex items-start justify-between gap-3", headerClassName)}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className={cn("h-5 w-2/5 max-w-55 rounded", pulse)} />
            <Skeleton className={cn("h-3 w-3/5 max-w-75 rounded", pulse)} />
          </div>
          <Skeleton className={cn("h-8 w-20 shrink-0 rounded-md", pulse)} />
        </div>
      ) : null}

      {showLegend ? (
        <div className="mt-4 flex flex-wrap items-center gap-2" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <span key={item} className="flex items-center gap-1.5">
              <Skeleton className={cn("size-2.5 rounded-full", pulse)} />
              <Skeleton className={cn("h-3 w-14 rounded", pulse)} />
            </span>
          ))}
        </div>
      ) : null}

      {orientation === "vertical" ? (
        <div className={cn("mt-4", showTitle || showLegend ? undefined : "mt-0")}>
          <div
            aria-hidden="true"
            className={cn(
              "flex items-end gap-2 sm:gap-3",
              chartHeightClass,
            )}
          >
            {Array.from({ length: count }).map((_, index) => (
              <Skeleton
                key={index}
                className={cn(
                  "w-full flex-1 rounded-t-md rounded-b-sm",
                  pulse,
                  barClassName,
                )}
                style={{ height: `${barSize(index)}%` }}
              />
            ))}
          </div>
          {showAxis ? (
            <div aria-hidden="true" className="mt-2">
              <div className="h-px w-full bg-border" />
              <div className="mt-1.5 flex justify-between gap-2">
                {Array.from({ length: Math.min(count, 7) }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className={cn("h-2.5 w-8 rounded-sm", pulse)}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className={cn("mt-4 space-y-2.5", showTitle || showLegend ? undefined : "mt-0")}>
          <div aria-hidden="true" className={cn("space-y-2.5", chartHeightClass, "overflow-hidden")}>
            {Array.from({ length: count }).map((_, index) => (
              <div key={index} className="flex items-center gap-2">
                <Skeleton className={cn("h-3 w-10 shrink-0 rounded-sm", pulse)} />
                <Skeleton
                  className={cn("h-5 rounded-md", pulse, barClassName)}
                  style={{ width: `${barSize(index)}%` }}
                />
              </div>
            ))}
          </div>
          {showAxis ? (
            <div aria-hidden="true">
              <div className="h-px w-full bg-border" />
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
};
