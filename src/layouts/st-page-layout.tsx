import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

export interface StPageLayoutProps {
  /** Conteúdo do topo (ex: título + filtros). Não renderiza nada se ausente. */
  header?: ReactNode;
  /** Conteúdo principal (ex: métricas + tabela). Único que rola quando há pin. */
  children: ReactNode;
  /** Conteúdo do rodapé (ex: barra de ações). Não renderiza nada se ausente. */
  footer?: ReactNode;
  /** Se true, o header fica fixo no topo e só o conteúdo rola. Default: true. */
  headerPinned?: boolean;
  /** Se true, o footer fica fixo no rodapé e só o conteúdo rola. Default: true. */
  footerPinned?: boolean;
  /** Classes extras do root (layout puro, sem sombra/borda automáticas). */
  className?: string;
  /** Classes extras do wrapper do header. */
  headerClassName?: string;
  /** Classes extras da área de conteúdo/rolagem (ex: "space-y-3 px-2 pb-3"). */
  contentClassName?: string;
  /** Classes extras do wrapper do footer. */
  footerClassName?: string;
  /**
   * Nome acessível da área de conteúdo. Quando informado, ela vira uma
   * região (`role="region"`) focável por Tab, para que usuários de teclado
   * consigam rolá-la com as setas/PageDown.
   */
  contentLabel?: string;
  /** Ref do elemento de conteúdo (ex.: para resetar o scroll ao trocar de aba). */
  contentRef?: Ref<HTMLDivElement>;
}

/**
 * Layout de página com header/footer opcionais e pin independentes.
 *
 * - `headerPinned` / `footerPinned` controlam cada extremidade separadamente.
 * - Quando pinado, a extremidade fica `shrink-0` fora da área de scroll;
 *   quando solto (`false`), ela rola junto com o conteúdo.
 * - O pai precisa ter altura definida (`h-screen`, `h-full`, `h-[...]`)
 *   para `h-full` funcionar e o scroll ficar contido no meio.
 */
export function StPageLayout({
  header,
  children,
  footer,
  headerPinned = true,
  footerPinned = true,
  className,
  headerClassName,
  contentClassName,
  footerClassName,
  contentLabel,
  contentRef,
}: StPageLayoutProps) {
  const contentAttrs = {
    "data-slot": "st-page-layout-content",
    ref: contentRef,
    role: contentLabel ? "region" : undefined,
    "aria-label": contentLabel,
    tabIndex: contentLabel ? 0 : undefined,
  } as const;
  const hasHeader = header !== undefined && header !== null && header !== false;
  const hasFooter = footer !== undefined && footer !== null && footer !== false;

  const headerNode = hasHeader ? (
    <div
      data-slot="st-page-layout-header"
      className={cn("shrink-0", headerClassName)}
    >
      {header}
    </div>
  ) : null;

  const footerNode = hasFooter ? (
    <div
      data-slot="st-page-layout-footer"
      className={cn("shrink-0", footerClassName)}
    >
      {footer}
    </div>
  ) : null;

  // Ambos pinados (ou ausentes): só o conteúdo rola.
  if (headerPinned && footerPinned) {
    return (
      <div
        data-slot="st-page-layout"
        className={cn(
          "flex h-full min-h-0 flex-col overflow-hidden",
          className,
        )}
      >
        {headerNode}
        <div
          {...contentAttrs}
          className={cn(
            "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto",
            contentClassName,
          )}
        >
          {children}
        </div>
        {footerNode}
      </div>
    );
  }

  // Nada pinado: tudo rola junto no root.
  if (!headerPinned && !footerPinned) {
    return (
      <div
        data-slot="st-page-layout"
        className={cn(
          "flex h-full min-h-0 flex-col overflow-x-hidden overflow-y-auto",
          className,
        )}
      >
        {headerNode}
        <div
          {...contentAttrs}
          className={cn("min-w-0 shrink-0", contentClassName)}
        >
          {children}
        </div>
        {footerNode}
      </div>
    );
  }

  // Só header pinado: header fixo, footer rola junto após o conteúdo.
  if (headerPinned && !footerPinned) {
    return (
      <div
        data-slot="st-page-layout"
        className={cn(
          "flex h-full min-h-0 flex-col overflow-hidden",
          className,
        )}
      >
        {headerNode}
        <div
          {...contentAttrs}
          className={cn(
            "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto",
            contentClassName,
          )}
        >
          {children}
          {footerNode}
        </div>
      </div>
    );
  }

  // Só footer pinado: header rola junto antes do conteúdo, footer fixo.
  return (
    <div
      data-slot="st-page-layout"
      className={cn("flex h-full min-h-0 flex-col overflow-hidden", className)}
    >
      <div
        {...contentAttrs}
        className={cn(
          "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto",
          contentClassName,
        )}
      >
        {headerNode}
        {children}
      </div>
      {footerNode}
    </div>
  );
}
