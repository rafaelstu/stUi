import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

export interface StTitleSkeletonProps {
  /** Exibe o placeholder do ícone. Padrão = true. */
  showIcon?: boolean;
  /** Exibe a linha de descrição. Padrão = true. */
  showDescription?: boolean;
  /** Exibe a linha de metadata. Padrão = true. */
  showMetadata?: boolean;
  /** Exibe o bloco de ações. Padrão = false. */
  showActions?: boolean;
  /** Quantidade de botões no bloco de ações. Padrão = 2. */
  actionsCount?: number;
  /** Desliga o `animate-pulse`. Padrão = false (animado). */
  static?: boolean;
  className?: string;
  /** Texto acessível do `role="status"`. */
  ariaLabel?: string;
  /**
   * Remove `role="status"`/rótulo e esconde o skeleton da árvore de
   * acessibilidade — use quando um container pai já anuncia o carregamento
   * (ex.: dentro do `StPageSkeleton`). Padrão = false.
   */
  decorative?: boolean;
}

/**
 * Skeleton do `StTitle`: espelha ícone + título + descrição +
 * metadata + ações para evitar layout shift no carregamento.
 */
export const StTitleSkeleton = ({
  showIcon = true,
  showDescription = true,
  showMetadata = true,
  showActions = false,
  actionsCount = 2,
  static: isStatic = false,
  className,
  ariaLabel = "Carregando título...",
  decorative = false,
}: StTitleSkeletonProps) => {
  // O `Skeleton` base já pulsa; `animate-none` (via tailwind-merge) o desliga.
  const pulse = isStatic ? "animate-none" : undefined;
  const actions = Number.isFinite(actionsCount)
    ? Math.max(0, Math.floor(actionsCount))
    : 0;

  return (
    <div
      role={decorative ? undefined : "status"}
      aria-label={decorative ? undefined : ariaLabel}
      aria-busy={decorative ? undefined : true}
      aria-hidden={decorative || undefined}
      data-slot="st-title-skeleton"
      className={cn("mb-3", className)}
    >
      {decorative ? null : <span className="sr-only">{ariaLabel}</span>}
      <div className="flex flex-col gap-3 px-2 pt-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center">
          {showIcon ? (
            <div className="hidden shrink-0 sm:block" aria-hidden="true">
              <Skeleton className={cn("size-10 rounded-xl", pulse)} />
            </div>
          ) : null}
          <div
            aria-hidden="true"
            className="min-w-0 flex flex-1 flex-col gap-2 sm:ml-4"
          >
            <Skeleton className={cn("h-6 w-56 max-w-full rounded sm:w-72", pulse)} />
            {showDescription ? (
              <Skeleton className={cn("h-4 w-72 max-w-full rounded sm:w-96", pulse)} />
            ) : null}
            {showMetadata ? (
              <span className="flex flex-wrap items-center gap-2">
                <Skeleton className={cn("h-5 w-20 rounded-full", pulse)} />
                <Skeleton className={cn("h-3 w-44 rounded", pulse)} />
              </span>
            ) : null}
          </div>
        </div>

        {showActions ? (
          <div
            aria-hidden="true"
            className="flex shrink-0 flex-wrap items-center gap-2 sm:ml-auto sm:justify-end sm:pl-4"
          >
            {Array.from({ length: actions }).map((_, index) => (
              <Skeleton
                key={index}
                className={cn("h-8 w-24 rounded-md", pulse)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};
