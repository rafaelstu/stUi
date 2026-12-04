import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import type { EChartsOption, EChartsType } from "echarts";

/**
 * Utilitários compartilhados de acessibilidade e tema dos gráficos ECharts.
 *
 * - `buildChartAriaOption`: liga o módulo `aria` do ECharts (necessário para
 *   os padrões/decal, que evitam depender só da cor).
 * - `describe*`: descrições textuais em pt-BR geradas a partir dos dados,
 *   usadas no `aria-describedby` do container `role="img"`.
 * - `usePrefersReducedMotion`: desliga animações quando o usuário pede.
 * - `CHART_THEME_TOKENS`: cores de texto/eixos por tema claro/escuro.
 */

export type StChartColorMode = "light" | "dark";

/** Props de acessibilidade comuns a todos os gráficos `St*Chart`. */
export interface StChartA11yProps {
  /**
   * Nome acessível do gráfico (`aria-label` do container `role="img"`).
   * Padrão = nome do tipo de gráfico (ex.: "Gráfico de barras").
   */
  ariaLabel?: string;
  /** Id de um título visível que nomeia o gráfico. Tem prioridade sobre `ariaLabel`. */
  ariaLabelledBy?: string;
  /**
   * Descrição textual do gráfico (`aria-describedby`). Padrão = resumo
   * gerado automaticamente em pt-BR a partir dos dados.
   */
  ariaDescription?: string;
  /**
   * Aplica padrões (decal) nas barras/fatias/áreas para que as séries não
   * se diferenciem só pela cor. Padrão = `false`.
   */
  decal?: boolean;
  /**
   * Renderiza uma tabela visualmente oculta (`sr-only`) com os dados,
   * como alternativa para leitores de tela. Padrão = `true`.
   */
  showDataTable?: boolean;
  /** Legenda (`<caption>`) da tabela oculta. Padrão = nome acessível. */
  dataTableCaption?: string;
  /**
   * Liga/desliga animações. Padrão = ligadas, exceto quando o sistema pede
   * movimento reduzido (`prefers-reduced-motion: reduce`).
   */
  animation?: boolean;
  /** Exibe o indicador de carregamento do ECharts e marca `aria-busy`. */
  loading?: boolean;
  /** Texto anunciado durante o carregamento. Padrão = "Carregando gráfico…". */
  loadingText?: string;
  /** Mensagem exibida quando não há dados. Padrão = "Sem dados para exibir.". */
  emptyText?: ReactNode;
}

/** Tabela de dados equivalente ao gráfico (lida por leitores de tela). */
export interface StChartDataTable {
  caption: string;
  /** Cabeçalho da primeira coluna (categorias). */
  rowHeader: string;
  /** Cabeçalhos das colunas de valores (geralmente as séries). */
  columns: string[];
  rows: Array<{ header: string; cells: string[] }>;
}

/** Templates pt-BR do gerador automático de descrição do ECharts. */
export const ST_CHART_ARIA_LABELS_PT_BR = {
  general: {
    withTitle: 'Gráfico intitulado "{title}"',
    withoutTitle: "Gráfico",
  },
  series: {
    maxCount: 10,
    single: {
      prefix: "",
      withName: " do tipo {seriesType}, série {seriesName}.",
      withoutName: " do tipo {seriesType}.",
    },
    multiple: {
      prefix: " com {seriesCount} séries.",
      withName: " A série {seriesId} é do tipo {seriesType} e representa {seriesName}.",
      withoutName: " A série {seriesId} é do tipo {seriesType}.",
      separator: { middle: "", end: "" },
    },
  },
  data: {
    maxCount: 10,
    allData: " Os dados são: ",
    partialData: " Os primeiros {displayCnt} itens são: ",
    withName: "{name}: {value}",
    withoutName: "{value}",
    separator: { middle: "; ", end: "." },
  },
} as const;

export interface ChartAriaConfig {
  /** Padrões (decal) para não depender só da cor. */
  decal?: boolean;
  /**
   * Descrição repassada ao ECharts. Só é usada quando
   * `echartsLabel` é `true` (o container React já expõe a descrição).
   */
  description?: string;
  /**
   * Deixa o ECharts escrever `role="img"`/`aria-label` no próprio `<div>`.
   * Padrão = `false`: o container `StChartFrame` já é o `role="img"` e um
   * segundo `img` aninhado seria redundante.
   */
  echartsLabel?: boolean;
}

/** Monta a opção `aria` do ECharts (pt-BR) com decal opcional. */
export function buildChartAriaOption({
  decal = false,
  description,
  echartsLabel = false,
}: ChartAriaConfig = {}): NonNullable<EChartsOption["aria"]> {
  return {
    enabled: true,
    label: {
      ...ST_CHART_ARIA_LABELS_PT_BR,
      enabled: echartsLabel,
      ...(description ? { description } : {}),
    },
    decal: { show: decal },
  };
}

// ---------------------------------------------------------------------------
// Movimento reduzido
// ---------------------------------------------------------------------------

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function getReducedMotionQuery(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY);
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = getReducedMotionQuery();
  if (!query) return () => {};
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }
  // Safari < 14.
  query.addListener?.(onChange);
  return () => query.removeListener?.(onChange);
}

function getReducedMotionSnapshot(): boolean {
  return getReducedMotionQuery()?.matches ?? false;
}

/** `true` quando o sistema pede movimento reduzido. Reage a mudanças. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
}

/** Resolve `animation`: prop explícita > preferência do sistema. */
export function resolveChartAnimation(
  animation: boolean | undefined,
  prefersReducedMotion: boolean,
): boolean {
  return animation ?? !prefersReducedMotion;
}

// ---------------------------------------------------------------------------
// Tema claro/escuro
// ---------------------------------------------------------------------------

/** Cores de texto e eixos (fundo claro = card branco, escuro = card `#171717`). */
export const CHART_THEME_TOKENS = {
  light: {
    text: "#374151",
    mutedText: "#6b7280",
    axisLine: "#d1d5db",
    splitLine: "#e5e7eb",
    tooltipBg: "#ffffff",
    tooltipBorder: "#e5e7eb",
    tooltipText: "#1f2937",
    loadingMask: "rgba(255, 255, 255, 0.8)",
    surface: "#ffffff",
  },
  dark: {
    text: "#e5e5e5",
    mutedText: "#a3a3a3",
    axisLine: "#404040",
    splitLine: "#2a2a2a",
    tooltipBg: "#171717",
    tooltipBorder: "#404040",
    tooltipText: "#f5f5f5",
    loadingMask: "rgba(23, 23, 23, 0.8)",
    surface: "#171717",
  },
} as const;

export type ChartThemeTokens = (typeof CHART_THEME_TOKENS)[StChartColorMode];

export function chartThemeTokens(isDark: boolean): ChartThemeTokens {
  return isDark ? CHART_THEME_TOKENS.dark : CHART_THEME_TOKENS.light;
}

/** `loadingOption` do ECharts com texto pt-BR e cores do tema. */
export function buildChartLoadingOption(isDark: boolean, color = "#583894") {
  const t = chartThemeTokens(isDark);
  return {
    text: "Carregando…",
    color,
    textColor: t.text,
    maskColor: t.loadingMask,
  };
}

// ---------------------------------------------------------------------------
// Descrições textuais
// ---------------------------------------------------------------------------

export const CHART_EMPTY_DESCRIPTION = "Sem dados para exibir.";

const defaultNumber = (value: number) =>
  value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

/** Junta itens como "A, B e C". */
export function joinPtBr(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count.toLocaleString("pt-BR")} ${count === 1 ? singular : pluralForm}`;
}

interface Extremes {
  min: { value: number; label: string };
  max: { value: number; label: string };
}

function extremes(
  values: Array<number | null | undefined>,
  labels: string[],
): Extremes | null {
  let result: Extremes | null = null;
  values.forEach((value, index) => {
    if (typeof value !== "number" || !Number.isFinite(value)) return;
    const label = labels[index] ?? `#${index + 1}`;
    if (!result) {
      result = { min: { value, label }, max: { value, label } };
      return;
    }
    if (value < result.min.value) result.min = { value, label };
    if (value > result.max.value) result.max = { value, label };
  });
  return result;
}

export interface DescribeSeriesInput {
  name: string;
  values: Array<number | null | undefined>;
}

/** `true` quando não há nenhum valor finito nas séries. */
export function hasNoChartData(series: DescribeSeriesInput[]): boolean {
  return !series.some((s) =>
    s.values.some((v) => typeof v === "number" && Number.isFinite(v)),
  );
}

export interface DescribeCartesianInput {
  /** Ex.: "Gráfico de barras verticais". */
  kind: string;
  labels: string[];
  series: DescribeSeriesInput[];
  formatValue?: (value: number) => string;
  /** Frases extras no fim (ex.: "Meta: 100."). */
  extra?: string[];
}

/**
 * Descrição de gráficos cartesianos (barras/linhas):
 * tipo, quantidade de categorias, intervalo e extremos de cada série.
 */
export function describeCartesianChart({
  kind,
  labels,
  series,
  formatValue = defaultNumber,
  extra = [],
}: DescribeCartesianInput): string {
  if (labels.length === 0 || hasNoChartData(series)) {
    return `${kind}. ${CHART_EMPTY_DESCRIPTION}`;
  }
  const parts: string[] = [];
  const range =
    labels.length > 1 ? `, de ${labels[0]} a ${labels[labels.length - 1]}` : `: ${labels[0]}`;
  const seriesNames = series.map((s) => s.name);
  parts.push(
    `${kind} com ${plural(labels.length, "categoria", "categorias")}${range}` +
      (series.length > 1
        ? ` e ${plural(series.length, "série", "séries")}: ${joinPtBr(seriesNames)}.`
        : "."),
  );
  for (const s of series) {
    const ext = extremes(s.values, labels);
    if (!ext) {
      parts.push(`${s.name}: sem valores.`);
      continue;
    }
    parts.push(
      ext.min.label === ext.max.label && ext.min.value === ext.max.value
        ? `${s.name}: ${formatValue(ext.max.value)} em ${ext.max.label}.`
        : `${s.name}: maior valor ${formatValue(ext.max.value)} em ${ext.max.label}; ` +
            `menor valor ${formatValue(ext.min.value)} em ${ext.min.label}.`,
    );
  }
  parts.push(...extra);
  return parts.join(" ");
}

/** Monta a tabela oculta de um gráfico cartesiano (linhas = categorias). */
export function buildCartesianDataTable({
  caption,
  rowHeader = "Categoria",
  labels,
  series,
  formatValue = defaultNumber,
}: {
  caption: string;
  rowHeader?: string;
  labels: string[];
  series: DescribeSeriesInput[];
  formatValue?: (value: number, seriesIndex: number, dataIndex: number) => string;
}): StChartDataTable | null {
  if (labels.length === 0 || series.length === 0) return null;
  return {
    caption,
    rowHeader,
    columns: series.map((s) => s.name),
    rows: labels.map((label, dataIndex) => ({
      header: label,
      cells: series.map((s, seriesIndex) => {
        const value = s.values[dataIndex];
        return typeof value === "number" && Number.isFinite(value)
          ? formatValue(value, seriesIndex, dataIndex)
          : "—";
      }),
    })),
  };
}

/** Converte o valor de um item ECharts (`number | {value}`) em número. */
export function numericValue(item: unknown): number | null {
  if (typeof item === "number") return Number.isFinite(item) ? item : null;
  if (item && typeof item === "object" && "value" in item) {
    const value = (item as { value?: unknown }).value;
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }
  return null;
}

/**
 * Aplica as cores do tema à legenda **somente se ela existir** na option
 * (não cria uma legenda nova). As cores definidas pelo usuário prevalecem.
 */
export function themeChartLegend(option: EChartsOption, isDark: boolean): void {
  const legend = option.legend;
  if (!legend) return;
  const t = chartThemeTokens(isDark);
  const apply = (item: Record<string, unknown>) => {
    const textStyle = (item.textStyle ?? {}) as Record<string, unknown>;
    const pageTextStyle = (item.pageTextStyle ?? {}) as Record<string, unknown>;
    return {
      ...item,
      textStyle: { color: t.text, ...textStyle },
      pageTextStyle: { color: t.mutedText, ...pageTextStyle },
      pageIconColor: item.pageIconColor ?? t.text,
      pageIconInactiveColor: item.pageIconInactiveColor ?? t.axisLine,
    };
  };
  option.legend = (
    Array.isArray(legend)
      ? legend.map((l) => apply(l as Record<string, unknown>))
      : apply(legend as Record<string, unknown>)
  ) as EChartsOption["legend"];
}

/**
 * `onChartReady` comum: o echarts-for-react fixa a largura medida na montagem e
 * ignora o 1º aviso de resize, então se o layout cresceu nesse meio-tempo
 * (ex.: sidebar que some no mobile) o gráfico fica preso na largura antiga.
 */
export function fitChartToContainer(instance: EChartsType): void {
  requestAnimationFrame(() => {
    if (instance.isDisposed()) return;
    const dom = instance.getDom();
    if (dom.clientWidth !== instance.getWidth() || dom.clientHeight !== instance.getHeight()) {
      instance.resize({ width: "auto", height: "auto" });
    }
  });
}
