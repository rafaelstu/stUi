import { isValidElement, useId, useRef, type ReactNode } from "react";
import { useIsScrollable } from "@/hooks/use-is-scrollable";
import { cn } from "cn";

export interface StMetricBarListMetric {
  title: ReactNode;
  text: ReactNode;
}

/** Valor da linha: conteúdo livre ou `{ value, percentage }` (valor em negrito + percentual). */
export type StMetricBarListValueLabel =
  ReactNode | { value: string; percentage: string };

export interface StMetricBarListItem {
  /** Chave opcional da linha. Padrão = índice. */
  id?: string | number;
  label: ReactNode;
  value: number;
  /** Padrão = `value` formatado em `pt-BR`. */
  valueLabel?: StMetricBarListValueLabel;
  /**
   * Texto lido por leitores de tela para o valor da barra
   * (`aria-valuetext`). Padrão = derivado de `valueLabel` quando é texto.
   */
  ariaValueText?: string;
}

export type StMetricBarListVariant = "inline" | "stacked";

export interface StMetricBarListList {
  title?: ReactNode;
  /** Valor que representa 100% da barra. */
  maxValue: number;
  /** Conteúdo à direita do título (texto ou ação). */
  meta?: ReactNode;
  items: StMetricBarListItem[];
  /** Chamado ao clicar em uma linha. Quando definido, as linhas viram botões. */
  onItemClick?: (item: StMetricBarListItem, index: number) => void;
  /** Índice da linha selecionada; as demais ficam esmaecidas. */
  selectedIndex?: number | null;
  /**
   * Layout das linhas. `inline` (padrão): rótulo, barra e valor lado a lado.
   * `stacked`: rótulo e valor acima de uma barra fina com a largura toda.
   */
  variant?: StMetricBarListVariant;
  /** Valor da meta na mesma escala de `value`. Mostra uma linha tracejada sobre as barras. */
  target?: number;
  /** Rótulo da meta. Padrão = `Meta ${target}` em `pt-BR`. */
  targetLabel?: ReactNode;
  /** Nível do título. Padrão = `"h3"`. */
  titleAs?: "h2" | "h3" | "h4" | "h5" | "h6";
}

export interface StMetricBarListClassNames {
  /** Padrão = `border-primary`. */
  metricBorderClassName?: string;
  /** Padrão = `text-primary`. */
  metricTextClassName?: string;
  /** Cores CSS da barra (ex: hex). Padrão = primary e primary com 12% de opacidade. */
  listBarColor?: { empty?: string; fill?: string };
}

export interface StMetricBarListProps {
  metrics?: StMetricBarListMetric[];
  list?: StMetricBarListList;
  classNames?: StMetricBarListClassNames;
  className?: string;
  /** Classes da `ul` da lista. Padrão = altura máxima de 384px (`max-h-96`) com rolagem vertical. */
  listClassName?: string;
  /**
   * Papel ARIA das barras. `"meter"` é o mais correto semanticamente;
   * `"progressbar"` (padrão) tem suporte mais amplo em leitores de tela.
   */
  barRole?: "progressbar" | "meter";
}

const DEFAULT_FILL = "var(--primary)";
const DEFAULT_EMPTY = "color-mix(in oklab, var(--primary) 12%, transparent)";

// `-m-1 p-1`: a área de rolagem cresce 4px para cada lado. Assim o fundo do
// hover das linhas (que usam `-m-1`) cabe nela e não cria rolagem extra.
const LIST_CLASS =
  "-m-1 max-h-96 overflow-y-auto p-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

const INLINE_ROW_CLASS =
  "grid items-center gap-x-6 gap-y-1 md:col-span-3 md:grid-cols-subgrid";

function clampPercent(value: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, (value / max) * 100));
}

function isValuePercentage(
  label: StMetricBarListValueLabel,
): label is { value: string; percentage: string } {
  return (
    typeof label === "object" &&
    label !== null &&
    !isValidElement(label) &&
    "value" in label &&
    "percentage" in label
  );
}

/** Texto do valor para `aria-valuetext`. */
export function metricBarValueText(item: StMetricBarListItem): string {
  if (item.ariaValueText) return item.ariaValueText;
  const { valueLabel } = item;
  if (valueLabel !== undefined && isValuePercentage(valueLabel)) {
    return `${valueLabel.value} (${valueLabel.percentage})`;
  }
  if (typeof valueLabel === "string" || typeof valueLabel === "number") {
    return String(valueLabel);
  }
  return Number.isFinite(item.value) ? item.value.toLocaleString("pt-BR") : "—";
}

function renderValueLabel(item: StMetricBarListItem): ReactNode {
  const { valueLabel } = item;
  if (valueLabel === undefined) {
    return (
      <span className="font-semibold">
        {item.value.toLocaleString("pt-BR")}
      </span>
    );
  }
  if (isValuePercentage(valueLabel)) {
    return (
      <>
        <span className="font-semibold">{valueLabel.value}</span>{" "}
        <span className="text-xs text-muted-foreground">
          {valueLabel.percentage}
        </span>
      </>
    );
  }
  return valueLabel;
}

export const StMetricBarList = ({
  metrics,
  list,
  classNames,
  className,
  listClassName,
  barRole = "progressbar",
}: StMetricBarListProps) => {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const listRef = useRef<HTMLUListElement>(null);
  const isScrollable = useIsScrollable(listRef);
  const TitleTag = list?.titleAs ?? "h3";
  const fill = classNames?.listBarColor?.fill ?? DEFAULT_FILL;
  const empty = classNames?.listBarColor?.empty ?? DEFAULT_EMPTY;
  const max = list?.maxValue ?? 0;
  const isStacked = list?.variant === "stacked";
  const selectedIndex = list?.selectedIndex ?? null;
  const target = list?.target;
  const targetPercent =
    target !== undefined && Number.isFinite(target) && max > 0
      ? clampPercent(target, max)
      : null;

  const labelId = (index: number) => `${baseId}-label-${index}`;

  const renderBar = (
    item: StMetricBarListItem,
    index: number,
    shapeClassName: string,
  ) => (
    <div
      data-slot="st-metric-bar-list-bar"
      className={cn("overflow-hidden", shapeClassName)}
      style={{ background: empty }}
      role={barRole}
      // O rótulo é ReactNode: o nome vem do elemento visível.
      aria-labelledby={labelId(index)}
      aria-valuenow={
        max > 0 && Number.isFinite(item.value)
          ? Math.min(max, Math.max(0, item.value))
          : 0
      }
      aria-valuemin={0}
      aria-valuemax={max > 0 ? max : 100}
      aria-valuetext={metricBarValueText(item)}
    >
      <div
        className={cn(
          "h-full transition-[width] duration-500 motion-reduce:transition-none",
          isStacked ? "rounded-full" : "rounded-sm",
        )}
        style={{ width: `${clampPercent(item.value, max)}%`, background: fill }}
      />
    </div>
  );

  const targetLabel =
    targetPercent !== null ? (
      <div
        className="pointer-events-none absolute z-10 max-w-full whitespace-nowrap text-xs text-muted-foreground"
        style={{
          top: "-1.5rem",
          left: `${targetPercent}%`,
          transform: `translateX(-${targetPercent}%)`,
        }}
      >
        {list?.targetLabel ?? `Meta ${target!.toLocaleString("pt-BR")}`}
      </div>
    ) : null;

  const targetLine =
    targetPercent !== null ? (
      <div
        aria-hidden="true"
        data-slot="st-metric-bar-list-target"
        className="pointer-events-none absolute inset-y-0 z-10 border-l border-dashed border-foreground/70"
        style={{ left: `${targetPercent}%` }}
      />
    ) : null;

  const rowCount = list?.items.length ?? 0;
  const hasTarget = targetPercent !== null && rowCount > 0;

  const listA11yProps = {
    ref: listRef,
    // Lista rolável sem botões precisa receber foco para rolar pelo teclado.
    tabIndex: isScrollable && !list?.onItemClick ? 0 : undefined,
    "aria-labelledby": list?.title ? titleId : undefined,
  };

  // Fica dentro da área de rolagem, na coluna das barras, e ocupa todas as
  // linhas. As linhas têm `gridRow` explícito para que esta camada fique sobre
  // elas sem empurrá-las. Assim a meta acompanha a largura real das barras,
  // mesmo com barra de rolagem.
  const renderTargetOverlay = (columnClassName: string) =>
    hasTarget ? (
      <li
        aria-hidden="true"
        data-slot="st-metric-bar-list-target-layer"
        className={cn("pointer-events-none relative", columnClassName)}
        style={{ gridRow: `1 / span ${rowCount}` }}
      >
        {targetLabel}
        {targetLine}
      </li>
    ) : null;

  const renderItem = (
    item: StMetricBarListItem,
    index: number,
    itemClassName: string,
    buttonClassName: string,
    content: ReactNode,
    gridRow?: number,
  ) => {
    const isDimmed = selectedIndex !== null && selectedIndex !== index;
    return (
      <li
        key={item.id ?? index}
        data-slot="st-metric-bar-list-item"
        className={cn(
          itemClassName,
          "transition-opacity motion-reduce:transition-none",
          isDimmed && "opacity-40",
        )}
        style={
          gridRow === undefined ? undefined : { gridRow, gridColumn: "1 / -1" }
        }
      >
        {list?.onItemClick ? (
          <button
            type="button"
            onClick={() => list.onItemClick?.(item, index)}
            aria-pressed={selectedIndex === index}
            className={cn(
              buttonClassName,
              "cursor-pointer rounded-md text-left transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:bg-muted",
            )}
          >
            {content}
          </button>
        ) : (
          content
        )}
      </li>
    );
  };

  return (
    <div
      data-slot="st-metric-bar-list"
      className={cn("flex flex-col gap-4", className)}
    >
      {metrics && metrics.length > 0 ? (
        // `dl`: cada métrica é um par termo/valor para leitores de tela.
        <dl className="flex flex-wrap gap-4">
          {metrics.map((metric, index) => (
            <div
              key={index}
              data-slot="st-metric-bar-list-metric"
              className={cn(
                "min-w-48 w-fit flex-1 border-l-3 pl-3",
                classNames?.metricBorderClassName ?? "border-primary",
              )}
            >
              <dt className="text-xs text-muted-foreground">{metric.title}</dt>
              <dd
                className={cn(
                  "text-lg font-semibold leading-tight",
                  classNames?.metricTextClassName ?? "text-primary",
                )}
              >
                {metric.text}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {list ? (
        <div className="flex flex-col gap-4">
          {list.title || list.meta ? (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              {list.title ? (
                <TitleTag id={titleId} className="text-sm font-semibold">
                  {list.title}
                </TitleTag>
              ) : (
                <span />
              )}
              {list.meta ? (
                <div className="text-xs text-muted-foreground">{list.meta}</div>
              ) : null}
            </div>
          ) : null}

          {hasTarget ? (
            // A linha da meta é só visual (aria-hidden): o texto fica aqui.
            <p className="sr-only">
              {typeof list.targetLabel === "string"
                ? list.targetLabel
                : `Meta: ${target!.toLocaleString("pt-BR")}`}
            </p>
          ) : null}

          {isStacked ? (
            <ul
              {...listA11yProps}
              className={cn(
                "grid grid-cols-1 gap-4",
                LIST_CLASS,
                hasTarget && "pt-7",
                listClassName,
              )}
            >
              {list.items.map((item, index) =>
                renderItem(
                  item,
                  index,
                  "block",
                  "-m-1 block w-[calc(100%+0.5rem)] p-1",
                  <>
                    <div className="flex items-baseline justify-between gap-4">
                      <div
                        id={labelId(index)}
                        className="min-w-0 text-xs text-muted-foreground"
                      >
                        {item.label}
                      </div>
                      <div className="shrink-0 text-xs tabular-nums">
                        {renderValueLabel(item)}
                      </div>
                    </div>
                    {renderBar(item, index, "mt-1 h-2 rounded-full")}
                  </>,
                  hasTarget ? index + 1 : undefined,
                ),
              )}
              {renderTargetOverlay("col-start-1")}
            </ul>
          ) : (
            <ul
              {...listA11yProps}
              className={cn(
                "grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-[fit-content(40%)_minmax(8rem,1fr)_max-content]",
                LIST_CLASS,
                hasTarget && "pt-7",
                listClassName,
              )}
            >
              {list.items.map((item, index) =>
                renderItem(
                  item,
                  index,
                  INLINE_ROW_CLASS,
                  cn(INLINE_ROW_CLASS, "-m-1 p-1"),
                  <>
                    <div id={labelId(index)} className="min-w-0 text-sm">
                      {item.label}
                    </div>
                    {renderBar(item, index, "h-6 rounded-sm")}
                    <div className="text-sm tabular-nums md:text-right">
                      {renderValueLabel(item)}
                    </div>
                  </>,
                  hasTarget ? index + 1 : undefined,
                ),
              )}
              {renderTargetOverlay("col-start-1 md:col-start-2")}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
};
