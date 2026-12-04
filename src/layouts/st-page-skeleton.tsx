import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StPageLayout } from "./st-page-layout";
import { StIndicatorCard } from "@/components/st-indicator-card";
import {
  StTitleSkeleton,
  type StTitleSkeletonProps,
} from "@/components/st-title-skeleton";
import {
  StChartSkeleton,
  type StChartSkeletonProps,
} from "@/components/st-chart-skeleton";

export interface StPageSkeletonProps {
  /** Exibe o `StTitleSkeleton` no header. Padrão = true. */
  showTitle?: boolean;
  /** Props repassadas ao `StTitleSkeleton`. */
  titleProps?: Omit<StTitleSkeletonProps, "ariaLabel">;
  /** Quantidade de cards de métrica. `0` esconde. Padrão = 3. */
  metricsCount?: number;
  /** Classes do grid de métricas. */
  metricsClassName?: string;
  /** Quantidade de gráficos. `0` esconde. Padrão = 1. */
  chartCount?: number;
  /** Props repassadas a cada `StChartSkeleton`. */
  chartProps?: StChartSkeletonProps;
  /** Classes do wrapper dos gráficos. */
  chartsClassName?: string;
  /** Quantidade de linhas da lista. `0` esconde. Padrão = 3. */
  listRows?: number;
  /** Classes do wrapper da lista. */
  listClassName?: string;
  /** Exibe a barra de ações no rodapé. Padrão = false. */
  showFooter?: boolean;
  /** Envolve no `StPageLayout` (pin + scroll fiéis à página real). Padrão = true. */
  usePageLayout?: boolean;
  /** Repassado ao `StPageLayout`. Padrão = true. */
  headerPinned?: boolean;
  /** Repassado ao `StPageLayout`. Padrão = true. */
  footerPinned?: boolean;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
  /**
   * Conteúdo customizado no lugar dos blocos padrão
   * (métricas + gráficos + lista). O header/footer skeleton
   * continuam respeitando `showTitle` / `showFooter`.
   */
  children?: ReactNode;
  /** Texto acessível do `role="status"`. */
  ariaLabel?: string;
  /** Desliga o `animate-pulse` de todos os blocos. Padrão = false (animado). */
  static?: boolean;
}

function toCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function ListRowSkeleton({ pulse }: { pulse?: string }) {
  return (
    <Card aria-hidden="true" className="p-4 shadow-sm">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton className={cn("h-5 w-40 rounded", pulse)} />
          <Skeleton className={cn("h-5 w-16 rounded-full", pulse)} />
        </div>
        <Skeleton className={cn("h-4 w-full rounded", pulse)} />
        <Skeleton className={cn("h-4 w-2/3 rounded", pulse)} />
        <Skeleton className={cn("h-3 w-32 rounded", pulse)} />
      </div>
    </Card>
  );
}

function FooterSkeleton({ pulse }: { pulse?: string }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <Skeleton className={cn("h-4 w-48 rounded", pulse)} />
      <div className="flex gap-2">
        <Skeleton className={cn("h-8 w-24 rounded-md", pulse)} />
        <Skeleton className={cn("h-8 w-32 rounded-md", pulse)} />
      </div>
    </div>
  );
}

/**
 * Layout de página em skeleton: compõe `StTitleSkeleton` +
 * cards de métrica + `StChartSkeleton` + lista. Cada bloco é
 * ligável/desligável via props (`metricsCount`, `chartCount`,
 * `listRows`, `showTitle`, `showFooter`) para espelhar a página
 * real sem layout shift.
 */
export function StPageSkeleton({
  showTitle = true,
  titleProps,
  metricsCount = 3,
  metricsClassName,
  chartCount = 1,
  chartProps,
  chartsClassName,
  listRows = 3,
  listClassName,
  showFooter = false,
  usePageLayout = true,
  headerPinned = true,
  footerPinned = true,
  className,
  headerClassName,
  contentClassName,
  footerClassName,
  children,
  ariaLabel = "Carregando página...",
  static: isStatic = false,
}: StPageSkeletonProps) {
  const metrics = toCount(metricsCount);
  const charts = toCount(chartCount);
  const rows = toCount(listRows);
  // O `Skeleton` base já pulsa; `animate-none` (via tailwind-merge) o desliga.
  const pulse = isStatic ? "animate-none" : undefined;

  // Os skeletons internos são decorativos: só o root anuncia o carregamento
  // (evita vários `role="status"` aninhados lidos em sequência).
  const header = showTitle ? (
    <div className={cn("border-b bg-card", headerClassName)}>
      <StTitleSkeleton static={isStatic} {...titleProps} decorative />
    </div>
  ) : undefined;

  const footer = showFooter ? (
    <div className={cn("border-t bg-card px-4 py-3", footerClassName)}>
      <FooterSkeleton pulse={pulse} />
    </div>
  ) : undefined;

  const content = children ?? (
    <>
      {metrics > 0 ? (
        <div
          data-slot="st-page-skeleton-metrics"
          aria-hidden="true"
          className={cn("grid gap-3 sm:grid-cols-3", metricsClassName)}
        >
          {Array.from({ length: metrics }).map((_, index) => (
            <StIndicatorCard
              key={index}
              loading
              title="Carregando"
              value="—"
              leftBorderColor=""
            />
          ))}
        </div>
      ) : null}

      {charts > 0 ? (
        <div
          data-slot="st-page-skeleton-charts"
          className={cn(
            "grid gap-3",
            charts > 1 && "md:grid-cols-2",
            chartsClassName,
          )}
        >
          {Array.from({ length: charts }).map((_, index) => (
            <StChartSkeleton
              key={index}
              static={isStatic}
              {...chartProps}
              decorative
            />
          ))}
        </div>
      ) : null}

      {rows > 0 ? (
        <div
          data-slot="st-page-skeleton-list"
          className={cn("grid gap-3", listClassName)}
        >
          {Array.from({ length: rows }).map((_, index) => (
            <ListRowSkeleton key={index} pulse={pulse} />
          ))}
        </div>
      ) : null}
    </>
  );

  if (!usePageLayout) {
    return (
      <div
        role="status"
        aria-label={ariaLabel}
        aria-busy="true"
        data-slot="st-page-skeleton"
        className={cn("flex min-h-0 flex-col", className)}
      >
        <span className="sr-only">{ariaLabel}</span>
        {header}
        <div className={cn("min-w-0 space-y-3 px-3 py-3", contentClassName)}>
          {content}
        </div>
        {footer}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={ariaLabel}
      aria-busy="true"
      data-slot="st-page-skeleton"
      className={cn("h-full min-h-0", className)}
    >
      <span className="sr-only">{ariaLabel}</span>
      <StPageLayout
        header={header}
        footer={footer}
        headerPinned={headerPinned}
        footerPinned={footerPinned}
        contentClassName={cn("space-y-3 px-3 py-3", contentClassName)}
      >
        {content}
      </StPageLayout>
    </div>
  );
}
