import type { MouseEvent, ReactNode } from "react";
import { useCallback, useState } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { StCard } from "./st-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "cn";

export type StIndicatorCardTrendDirection = "up" | "down" | "neutral";

/** Variação do indicador (ex.: comparação com o período anterior). */
export interface StIndicatorCardTrend {
  /** Direção da variação. Define o ícone e o texto para leitores de tela. */
  direction: StIndicatorCardTrendDirection;
  /** Texto visível da variação (ex.: `"+12,5%"`). */
  label: ReactNode;
  /** Complemento visível (ex.: `"vs. mês anterior"`). */
  context?: ReactNode;
  /**
   * Se subir é bom. Padrão = `true` (alta = verde, queda = vermelho).
   * Use `false` para indicadores em que a alta é ruim (ex.: inadimplência).
   */
  positiveIsGood?: boolean;
  /**
   * Prefixo lido por leitores de tela. Padrão: "Aumento de", "Queda de"
   * ou "Sem variação".
   */
  srLabel?: string;
}

export interface StIndicatorCardProps {
  title?: string;
  value?: string | number;
  meta?: string;
  loading?: boolean;
  iconSrc?: string | ReactNode;
  /** Padrão = `bg-primary/10 text-primary`. */
  accent?: string;
  /** Padrão = `border-l-primary`. */
  leftBorderColor?: string;
  textModal?: string | ReactNode;
  /** Título do modal de interpretação. Padrão = "Interpretação das informações". */
  modalTitle?: ReactNode;
  /**
   * Rótulo acessível do botão do ícone que abre o modal.
   * Padrão = `Interpretação de ${title}`.
   */
  modalTriggerLabel?: string;
  /**
   * Torna o card clicável (mouse e teclado: o card ganha um botão que ocupa
   * toda a área). O clique no ícone com `textModal` abre só o modal.
   */
  onClick?: (event: MouseEvent<HTMLDivElement>) => void;
  /** Destaca o fundo do card com `selectedClassName` (e `aria-pressed`). */
  isSelected?: boolean;
  /** Classes do fundo quando `isSelected`. Padrão = `bg-primary/10`. */
  selectedClassName?: string;
  /** Variação do indicador: ícone + texto (não só cor). */
  trend?: StIndicatorCardTrend;
}

const TREND_SR_LABEL: Record<StIndicatorCardTrendDirection, string> = {
  up: "Aumento de",
  down: "Queda de",
  neutral: "Sem variação:",
};

const TREND_ICON = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
} as const;

/** Classe de cor da variação: verde quando é boa, vermelha quando é ruim. */
export function indicatorTrendTone(
  direction: StIndicatorCardTrendDirection,
  positiveIsGood = true,
): "good" | "bad" | "neutral" {
  if (direction === "neutral") return "neutral";
  const isGood = direction === "up" ? positiveIsGood : !positiveIsGood;
  return isGood ? "good" : "bad";
}

const TONE_CLASS = {
  good: "text-emerald-700 dark:text-emerald-400",
  bad: "text-red-700 dark:text-red-400",
  neutral: "text-muted-foreground",
} as const;

function TrendBadge({ trend }: { trend: StIndicatorCardTrend }) {
  const Icon = TREND_ICON[trend.direction];
  const tone = indicatorTrendTone(trend.direction, trend.positiveIsGood);
  return (
    <span
      data-slot="st-indicator-card-trend"
      data-direction={trend.direction}
      data-tone={tone}
      className="mt-1 flex flex-wrap items-center gap-1 text-xs leading-tight"
    >
      <span className={cn("inline-flex items-center gap-0.5 font-medium", TONE_CLASS[tone])}>
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="sr-only">{trend.srLabel ?? TREND_SR_LABEL[trend.direction]} </span>
        {trend.label}
      </span>
      {trend.context ? (
        <span className="text-muted-foreground">{trend.context}</span>
      ) : null}
    </span>
  );
}

function IconVisual({ iconSrc }: { iconSrc: string | ReactNode }) {
  if (typeof iconSrc === "string") {
    return (
      <img
        src={iconSrc}
        alt=""
        className="h-6 w-6 object-contain sm:h-7 sm:w-7"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex items-center justify-center [&>svg]:h-6 [&>svg]:w-6 sm:[&>svg]:h-7 sm:[&>svg]:w-7"
    >
      {iconSrc}
    </span>
  );
}

export const StIndicatorCard = ({
  title,
  value,
  meta,
  loading = false,
  iconSrc,
  accent = "bg-primary/10 text-primary",
  leftBorderColor = "border-l-primary",
  textModal,
  modalTitle = "Interpretação das informações",
  modalTriggerLabel,
  onClick,
  isSelected,
  selectedClassName = "bg-primary/10",
  trend,
}: StIndicatorCardProps) => {
  const [openModal, setOpenModal] = useState<boolean>(false);
  const hasModal = Boolean(textModal);

  const handleOpenModal = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!textModal) return;
      // O ícone com modal não dispara o onClick do card.
      event.stopPropagation();
      setOpenModal(true);
    },
    [textModal],
  );

  const clickable = Boolean(onClick) && !loading;

  const iconElement = iconSrc ? (
    loading ? (
      <Skeleton className="h-6 w-6 rounded-full" />
    ) : hasModal ? (
      // Botão real: abre o modal pelo teclado também.
      <button
        type="button"
        onClick={handleOpenModal}
        aria-label={
          modalTriggerLabel ??
          (title ? `Interpretação de ${title}` : "Interpretação das informações")
        }
        aria-haspopup="dialog"
        className="flex size-full cursor-pointer items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <IconVisual iconSrc={iconSrc} />
      </button>
    ) : (
      <IconVisual iconSrc={iconSrc} />
    )
  ) : null;

  const textColumn = (
    <>
      <span
        className="block text-xs text-muted-foreground wrap-break-word sm:text-sm"
        title={title}
      >
        {loading ? (
          <Skeleton className="h-4 w-48 rounded sm:w-64" />
        ) : (
          <span>{title}</span>
        )}
      </span>
      <span
        className="mt-1 block truncate text-lg leading-tight font-semibold sm:text-xl"
        aria-live="polite"
        aria-atomic="true"
        title={typeof value === "string" ? value : undefined}
      >
        {loading ? (
          <Skeleton className="h-5 w-36 rounded sm:w-48" />
        ) : (
          <span>{value ?? "-"}</span>
        )}
      </span>

      {loading ? (
        <Skeleton className="mt-1 h-3 w-32 rounded sm:w-40" />
      ) : meta ? (
        <span
          className="block truncate text-[11px] leading-tight text-muted-foreground/80 sm:text-xs"
          title={meta}
        >
          <span>{meta}</span>
        </span>
      ) : null}
      {!loading && trend ? <TrendBadge trend={trend} /> : null}
    </>
  );

  return (
    <>
      <StCard
        className={cn(
          "relative min-h-16 w-full rounded-xl shadow-sm transition-colors motion-reduce:transition-none",
          leftBorderColor && `border-l-4 ${leftBorderColor}`,
          // Anel de foco do botão "esticado" aparece no card inteiro.
          clickable && "has-[[data-slot=st-indicator-card-action]:focus-visible]:ring-2 has-[[data-slot=st-indicator-card-action]:focus-visible]:ring-ring",
        )}
        bgColorClass={isSelected ? selectedClassName : "bg-card"}
        hoverClass={clickable && !isSelected ? "hover:bg-primary/5" : ""}
        cursorPointer={clickable}
        contentClassName="pl-4"
        header={null}
        footer={null}
        loading={false}
        icon={iconElement}
        edgeIcon={true}
        iconClassName={cn(
          "relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full sm:h-14 sm:w-14",
          accent,
          hasModal &&
            "cursor-pointer transition-all duration-200 ease-in-out motion-safe:hover:scale-110",
        )}
        content={
          <div
            className="flex h-full w-full flex-1 gap-4"
            data-selected={isSelected || undefined}
            aria-busy={loading || undefined}
          >
            {loading ? <span className="sr-only">Carregando indicador…</span> : null}
            {clickable ? (
              // Botão "esticado" (pseudo-elemento cobre o card): o card fica
              // acessível pelo teclado sem aninhar o botão do ícone. O clique
              // borbulha até o `onClick` do card.
              <button
                type="button"
                // O onClick fica no botão (não no StCard, que viraria
                // role=button e aninharia controles interativos).
                onClick={(event) =>
                  onClick?.(event as unknown as MouseEvent<HTMLDivElement>)
                }
                data-slot="st-indicator-card-action"
                // Só vira botão alternável quando a seleção é controlada.
                aria-pressed={isSelected === undefined ? undefined : isSelected}
                className="flex min-w-0 flex-1 cursor-pointer flex-col items-start text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none"
              >
                {textColumn}
              </button>
            ) : (
              <div className="flex min-w-0 flex-1 flex-col items-start">
                {textColumn}
              </div>
            )}
          </div>
        }
      />
      {/* Fora do card: eventos do portal do modal não chegam ao onClick do card. */}
      {hasModal ? (
        <Dialog open={openModal} onOpenChange={setOpenModal}>
          <DialogContent>
            <DialogTitle>{modalTitle}</DialogTitle>
            <DialogDescription>{textModal}</DialogDescription>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
};
