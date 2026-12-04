import { useId, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { StPageLayout } from "@/layouts/st-page-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Toaster, createToastManager } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/**
 * Peças compartilhadas pelos dashboards de exemplo.
 *
 * Hierarquia de headings: o app já tem `h1` (página) e `h2` (seção da
 * demo). O título do dashboard é `h3` e os painéis internos usam `h4`.
 * Os grids usam *container queries* (`@container` + `@lg:`/`@4xl:`), então o
 * dashboard se adapta à largura do próprio contêiner — inclusive quando é
 * renderizado numa coluna estreita (variação "mobile").
 */

export type DashboardTheme = "light" | "dark";

/** Props comuns a todos os dashboards de exemplo. */
export interface DashboardBaseProps {
  /** Classes do contêiner externo. Padrão = altura fixa de 860px. */
  className?: string;
  /** `"dark"` força o tema escuro só neste dashboard (wrapper com `.dark`). */
  theme?: DashboardTheme;
  /** Sufixo do nome acessível (diferencia várias instâncias na mesma página). */
  labelSuffix?: string;
  /** Mantém o cabeçalho com filtros fixo no topo. Padrão = true. */
  pinHeader?: boolean;
}

// ---------------------------------------------------------------------------
// Formatadores (pt-BR)
// ---------------------------------------------------------------------------

const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const BRL_COMPACTO = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});
const NUMERO = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const NUMERO_COMPACTO = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatarMoeda = (valor: number) => BRL.format(valor);
export const formatarMoedaCompacta = (valor: number) => BRL_COMPACTO.format(valor);
export const formatarNumero = (valor: number) => NUMERO.format(valor);
export const formatarNumeroCompacto = (valor: number) => NUMERO_COMPACTO.format(valor);
export const formatarPercentual = (valor: number, casas = 1) =>
  `${valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  })}%`;
export const formatarDecimal = (valor: number, casas = 1) =>
  valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
/** "2026-03-07" → "07/03/2026". */
export const formatarData = (iso: string) => {
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
};

/** Texto de variação, ex.: "+4,2% vs período anterior". */
export function textoVariacao(valor: number | null, sufixo = "vs período anterior") {
  if (valor === null || !Number.isFinite(valor)) return `sem base ${sufixo}`;
  const sinal = valor > 0 ? "+" : valor < 0 ? "−" : "";
  return `${sinal}${formatarDecimal(Math.abs(valor))}% ${sufixo}`;
}

/** Iniciais das duas primeiras palavras. */
export function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

// ---------------------------------------------------------------------------
// Estrutura
// ---------------------------------------------------------------------------

export interface DashboardFrameProps extends DashboardBaseProps {
  title: string;
  description?: ReactNode;
  /** Ícone decorativo ao lado do título. */
  icon?: ReactNode;
  /** Linha extra abaixo da descrição (ex.: data de atualização). */
  metadata?: ReactNode;
  /** Botões à direita do título. */
  actions?: ReactNode;
  /** Campos de filtro (já com `label`). */
  filters?: ReactNode;
  /** Mostra "Limpar filtros" quando definido. */
  onResetFilters?: () => void;
  /** Quantidade de filtros alterados (exibida no botão de limpar). */
  activeFilters?: number;
  /** Resumo anunciado em `aria-live` (ex.: "Exibindo 230 pedidos"). */
  status?: ReactNode;
  /** Marca a região como ocupada (`aria-busy`). */
  busy?: boolean;
  footer?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
}

/**
 * Moldura de dashboard: região rotulada pelo título (`h3`), cabeçalho com
 * filtros (`role="search"`) e conteúdo rolável via `StPageLayout`.
 */
export function DashboardFrame({
  title,
  description,
  icon,
  metadata,
  actions,
  filters,
  onResetFilters,
  activeFilters = 0,
  status,
  busy,
  footer,
  children,
  className,
  contentClassName,
  theme = "light",
  labelSuffix,
  pinHeader = true,
}: DashboardFrameProps) {
  const titleId = useId();
  const fullTitle = labelSuffix ? `${title} (${labelSuffix})` : title;

  const header = (
    <div className="space-y-3 border-b bg-card px-4 py-3">
      <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {icon ? (
            <div
              aria-hidden="true"
              className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary @md:flex [&>svg]:size-5"
            >
              {icon}
            </div>
          ) : null}
          <div className="min-w-0">
            <h3 id={titleId} className="text-lg leading-tight font-bold text-primary">
              {title}
              {labelSuffix ? <span className="sr-only"> ({labelSuffix})</span> : null}
            </h3>
            {description ? (
              <p className="text-xs text-muted-foreground @md:text-sm">{description}</p>
            ) : null}
            {metadata ? (
              <div className="text-xs text-muted-foreground italic">{metadata}</div>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {filters ? (
        <div role="search" aria-label={`Filtros: ${fullTitle}`} className="space-y-2">
          <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @4xl:grid-cols-4">
            {filters}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground" aria-live="polite" aria-atomic="true">
              {status}
            </p>
            {onResetFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                disabled={activeFilters === 0}
              >
                <RotateCcw data-icon="inline-start" aria-hidden="true" />
                Limpar filtros
                {activeFilters > 0 ? (
                  <Badge variant="secondary" aria-label={`${activeFilters} ativos`}>
                    {activeFilters}
                  </Badge>
                ) : null}
              </Button>
            ) : null}
          </div>
        </div>
      ) : status ? (
        <p className="text-xs text-muted-foreground" aria-live="polite" aria-atomic="true">
          {status}
        </p>
      ) : null}
    </div>
  );

  return (
    <div className={cn(theme === "dark" && "dark", "h-[860px] min-h-0", className)}>
      <section
        aria-labelledby={titleId}
        aria-busy={busy || undefined}
        data-slot="dashboard"
        className="@container flex h-full min-h-0 flex-col overflow-hidden bg-background text-foreground"
      >
        <StPageLayout
          header={header}
          footer={footer}
          headerPinned={pinHeader}
          contentClassName={cn("space-y-4 p-4", contentClassName)}
        >
          {children}
        </StPageLayout>
      </section>
    </div>
  );
}

/** Grid responsivo por container query. */
export function DashboardGrid({
  children,
  cols = 2,
  className,
}: {
  children: ReactNode;
  cols?: 2 | 3 | 4;
  className?: string;
}) {
  const colClass = {
    2: "@3xl:grid-cols-2",
    3: "@3xl:grid-cols-2 @6xl:grid-cols-3",
    4: "@lg:grid-cols-2 @5xl:grid-cols-4",
  }[cols];
  return <div className={cn("grid grid-cols-1 gap-4", colClass, className)}>{children}</div>;
}

export interface PanelProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Painel com título `h4`. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  const id = useId();
  return (
    <Card className={cn("gap-0 p-5 shadow-sm", className)} aria-labelledby={id} role="group">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 id={id} className="text-base font-semibold tracking-tight">
            {title}
          </h4>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      <div className={cn("mt-4 min-w-0", bodyClassName)}>{children}</div>
    </Card>
  );
}

export interface ChartPanelProps extends Omit<PanelProps, "children"> {
  /** Resumo textual do gráfico, lido por leitores de tela. */
  summary: ReactNode;
  children: ReactNode;
}

/**
 * Painel para gráficos ECharts (canvas). O gráfico fica num `figure` com
 * descrição textual (`summary`) para quem não enxerga o canvas.
 */
export function ChartPanel({ summary, children, ...panel }: ChartPanelProps) {
  const summaryId = useId();
  return (
    <Panel {...panel}>
      <figure aria-describedby={summaryId} className="m-0">
        {children}
        <figcaption id={summaryId} className="sr-only">
          {summary}
        </figcaption>
      </figure>
    </Panel>
  );
}

/** Avatar com iniciais + nome. */
export function PersonCell({ nome, detalhe }: { nome: string; detalhe?: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar size="sm" aria-hidden="true">
        <AvatarFallback>{iniciais(nome)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0">
        <span className="block truncate">{nome}</span>
        {detalhe ? (
          <span className="block truncate text-xs text-muted-foreground">{detalhe}</span>
        ) : null}
      </span>
    </span>
  );
}

const TONS = {
  sucesso:
    "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  alerta: "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  perigo: "border-red-600/30 bg-red-500/10 text-red-700 dark:text-red-300",
  info: "border-sky-600/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  neutro: "border-border bg-muted text-muted-foreground",
} as const;

export type StatusTone = keyof typeof TONS;

/** Selo de status com texto (a cor nunca é a única informação). */
export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <Badge variant="outline" className={TONS[tone]}>
      {children}
    </Badge>
  );
}

/**
 * Toaster isolado por dashboard: cada instância tem o próprio gerenciador,
 * para que várias seções na mesma página não dupliquem notificações.
 */
export function useDashboardToasts() {
  const [manager] = useState(() => createToastManager());
  const toaster = <Toaster toastManager={manager} />;
  return { toast: manager, toaster };
}

/** Conta quantos filtros diferem do padrão. */
export function contarFiltrosAtivos(valores: ReadonlyArray<unknown>, padroes: ReadonlyArray<unknown>) {
  return valores.reduce<number>((n, valor, i) => {
    return JSON.stringify(valor) === JSON.stringify(padroes[i]) ? n : n + 1;
  }, 0);
}

/** Wrapper estreito usado nas seções de variação mobile. */
export function MobileFrame({ children, label = "Prévia em largura de celular" }: { children: ReactNode; label?: string }) {
  return (
    <div className="flex justify-center bg-muted/40 p-4">
      <div
        className="w-full max-w-[390px] overflow-hidden rounded-[2rem] border-8 border-foreground/80 shadow-xl"
        aria-label={label}
        role="group"
      >
        {children}
      </div>
    </div>
  );
}
