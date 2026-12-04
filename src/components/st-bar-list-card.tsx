import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { useIsScrollable } from "@/hooks/use-is-scrollable";
import { cn } from "cn";

export interface StBarListCardItem {
  label: string;
  value: number;
  /** Chave estável da linha. Padrão = rótulo + índice. */
  id?: string | number;
}

/**
 * Cor da barra: sólida (`"#0ea5e9"`) ou gradiente da esquerda
 * (`colorFrom`) para a direita (`colorTo`).
 */
export type StBarListCardColor =
  string | { colorFrom: string; colorTo: string };

export interface StBarListCardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  items: StBarListCardItem[];
  /** Valor que representa 100% da barra. Padrão = maior `value` da lista. */
  maxValue?: number;
  /** Valor da meta na mesma escala de `value`. */
  target?: number;
  /** Rótulo da meta. Padrão = `Meta ${valueFormatter(target)}`. */
  targetLabel?: ReactNode;
  /** Padrão = gradiente verde-petróleo → azul (como no protótipo). */
  color?: StBarListCardColor;
  /** Padrão = `pt-BR` com 1 casa decimal (ex: `52,4`). */
  valueFormatter?: (value: number) => string;
  /** Conteúdo do valor por linha. Substitui `valueFormatter` apenas nas linhas. */
  renderValue?: (item: StBarListCardItem, index: number) => ReactNode;
  /** Chamado ao clicar em uma linha. Quando definido, as linhas viram botões. */
  onItemClick?: (item: StBarListCardItem, index: number) => void;
  /** Índice da linha destacada; as demais ficam esmaecidas. */
  selectedIndex?: number | null;
  emptyText?: string;
  className?: string;
  /** Classes da `ul` da lista. Padrão = altura máxima de 384px (`max-h-96`) com rolagem vertical. */
  listClassName?: string;
  /** Nível do título. Padrão = `"h3"`. */
  titleAs?: "h2" | "h3" | "h4" | "h5" | "h6";
  /**
   * Papel ARIA das barras. `"meter"` (valor dentro de um intervalo) é o
   * mais correto semanticamente; `"progressbar"` (padrão) tem suporte mais
   * amplo em leitores de tela antigos.
   */
  barRole?: "progressbar" | "meter";
  /** Rótulo acessível da lista. Padrão = `title` quando for texto. */
  listAriaLabel?: string;
}

const DEFAULT_COLOR: StBarListCardColor = {
  colorFrom: "#3ea38c",
  colorTo: "#2d5c7e",
};

const defaultValueFormatter = (value: number): string =>
  value.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

function resolveFill(color: StBarListCardColor): string {
  if (typeof color === "string") return color;
  return `linear-gradient(90deg, ${color.colorFrom}, ${color.colorTo})`;
}

export const StBarListCard = ({
  title,
  subtitle,
  actions,
  items,
  maxValue,
  target,
  targetLabel,
  color = DEFAULT_COLOR,
  valueFormatter = defaultValueFormatter,
  renderValue,
  onItemClick,
  selectedIndex = null,
  emptyText = "Nenhum item para exibir.",
  className,
  listClassName,
  titleAs: TitleTag = "h3",
  barRole = "progressbar",
  listAriaLabel,
}: StBarListCardProps) => {
  const titleId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const isScrollable = useIsScrollable(listRef);
  const max =
    maxValue ??
    Math.max(
      0,
      ...items.map((item) => (Number.isFinite(item.value) ? item.value : 0)),
    );
  const fill = resolveFill(color);
  const targetPercent =
    target !== undefined &&
    Number.isFinite(target) &&
    Number.isFinite(max) &&
    max > 0
      ? Math.min(100, Math.max(0, (target / max) * 100))
      : null;

  return (
    <Card className={cn("p-5 shadow-sm", className)}>
      <div className="flex items-start align-middle justify-between gap-3">
        <div>
          {title ? (
            <TitleTag id={titleId} className="text-lg font-semibold tracking-tight">
              {title}
            </TitleTag>
          ) : (
            <span />
          )}
          {subtitle ? (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="shrink-0 flex align-middle h-full">{actions}</div>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <div className="mt-4">
          {targetPercent !== null ? (
            // A linha da meta é só visual (aria-hidden): o texto fica aqui.
            <p className="sr-only">
              {typeof targetLabel === "string" || typeof targetLabel === "number"
                ? targetLabel
                : `Meta: ${valueFormatter(target!)}`}
            </p>
          ) : null}
          {/* `-m-1 p-1`: a área de rolagem cresce 4px para cada lado. Assim o
              fundo do hover das linhas (que usam `-m-1`) cabe nela e não cria
              rolagem extra. */}
          <ul
            ref={listRef}
            // Lista rolável sem itens focáveis precisa receber foco para
            // rolar pelo teclado.
            tabIndex={isScrollable && !onItemClick ? 0 : undefined}
            aria-label={listAriaLabel}
            aria-labelledby={!listAriaLabel && title ? titleId : undefined}
            className={cn(
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              "-m-1 grid max-h-96 grid-cols-1 gap-4 overflow-y-auto p-1",
              targetPercent !== null && "pt-7",
              listClassName,
            )}
          >
            {items.map((item, index) => {
              const percent =
                max > 0
                  ? Math.min(100, Math.max(0, (item.value / max) * 100))
                  : 0;
              const isDimmed =
                selectedIndex !== null && selectedIndex !== index;
              const valueText = valueFormatter(item.value);
              const safeValue = Number.isFinite(item.value) ? item.value : 0;
              const row = (
                <>
                  <div className="flex items-baseline justify-between gap-4">
                    <span
                      className="truncate text-xs text-muted-foreground transition-colors group-hover:text-foreground"
                      title={item.label}
                    >
                      {item.label}
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums">
                      {renderValue
                        ? renderValue(item, index)
                        : valueText}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 overflow-hidden rounded-full bg-muted"
                    data-slot="st-bar-list-card-bar"
                    role={barRole}
                    aria-label={item.label}
                    // `aria-valuenow` precisa ficar entre min e max; o valor
                    // real (formatado) vai em `aria-valuetext`.
                    aria-valuenow={max > 0 ? Math.min(max, Math.max(0, safeValue)) : 0}
                    aria-valuemin={0}
                    aria-valuemax={max > 0 ? max : 100}
                    aria-valuetext={valueText}
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                      style={{ width: `${percent}%`, background: fill }}
                    />
                  </div>
                </>
              );
              return (
                <li
                  key={item.id ?? `${index}-${item.label}`}
                  className={cn(
                    "transition-opacity motion-reduce:transition-none",
                    isDimmed && "opacity-40",
                  )}
                  style={
                    targetPercent === null
                      ? undefined
                      : { gridRow: index + 1, gridColumn: "1 / -1" }
                  }
                >
                  {onItemClick ? (
                    <button
                      type="button"
                      onClick={() => onItemClick(item, index)}
                      aria-pressed={selectedIndex === index}
                      className="group -m-1 block w-[calc(100%+0.5rem)] cursor-pointer rounded-md p-1 text-left transition-colors hover:bg-muted/70 active:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {row}
                    </button>
                  ) : (
                    row
                  )}
                </li>
              );
            })}
            {targetPercent !== null && (
              // Fica dentro da área de rolagem e ocupa todas as linhas. As
              // linhas têm `gridRow` explícito para que esta camada fique sobre
              // elas sem empurrá-las. Assim a meta acompanha a largura real das
              // barras, mesmo com barra de rolagem.
              <li
                aria-hidden="true"
                data-slot="st-bar-list-card-target-layer"
                className="pointer-events-none relative col-start-1"
                style={{ gridRow: `1 / span ${items.length}` }}
              >
                <div
                  className="absolute z-10 max-w-full whitespace-nowrap text-xs text-muted-foreground"
                  style={{
                    top: "-1.5rem",
                    left: `${targetPercent}%`,
                    transform: `translateX(-${targetPercent}%)`,
                  }}
                >
                  {targetLabel ?? `Meta ${valueFormatter(target!)}`}
                </div>
                <div
                  aria-hidden="true"
                  data-slot="st-bar-list-card-target"
                  className="absolute inset-y-0 z-10 border-l border-dashed border-foreground/70"
                  style={{ left: `${targetPercent}%` }}
                />
              </li>
            )}
          </ul>
        </div>
      )}
    </Card>
  );
};
