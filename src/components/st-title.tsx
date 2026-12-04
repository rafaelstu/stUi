import type { ReactNode } from "react";
import { cn } from "cn";

export interface StTitleProps {
  title: ReactNode;
  description?: ReactNode;
  metadata?: ReactNode;
  /**
   * Ícone decorativo à esquerda (oculto em telas pequenas e para leitores de
   * tela — o título já transmite o significado).
   */
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
  /** Nível do heading do título (`h1`…`h6`). Padrão = 1. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** `id` do heading (útil para `aria-labelledby` de uma região/página). */
  titleId?: string;
}

export const StTitle = ({
  title,
  description,
  metadata,
  icon,
  actions,
  className,
  headingLevel = 1,
  titleId,
}: StTitleProps) => {
  const Heading = `h${headingLevel}` as const;

  return (
    <header data-slot="st-title" className={className}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center">
          {icon ? (
            <div
              data-slot="st-title-icon"
              className="hidden shrink-0 sm:block"
              aria-hidden="true"
            >
              {icon}
            </div>
          ) : null}
          <div className={cn("flex min-w-0 flex-1 flex-col", icon && "sm:ml-4")}>
            <Heading
              id={titleId}
              className="text-lg leading-tight font-bold break-words text-primary sm:text-xl"
            >
              {title}
            </Heading>
            {description ? (
              <p className="text-xs tracking-wide break-words italic sm:text-sm">
                {description}
              </p>
            ) : null}

            {metadata ? (
              <div className="min-w-0 text-xs font-normal break-words italic">
                {metadata}
              </div>
            ) : null}
          </div>
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:ml-auto sm:justify-end sm:pl-4">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
};
