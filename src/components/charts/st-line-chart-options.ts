import type { EChartsOption } from "echarts";
import type {
  CallbackDataParams,
  ECElementEvent,
} from "echarts/types/dist/shared";
import { buildChartTooltip } from "@/utils/chartTooltip";
import {
  buildCartesianDataTable,
  buildChartAriaOption,
  chartThemeTokens,
  describeCartesianChart,
  themeChartLegend,
  type StChartDataTable,
} from "./chart-a11y";

export type StLineChartClickParams = ECElementEvent;

export type StLineChartThemeName =
  "sky" | "teal" | "green" | "violet" | "blue" | "amber" | "rose";

export interface StLineChartThemeColors {
  /** Linha principal (tom escuro). */
  line: string;
  /** Pontos, borda da área e tracejado (tom médio). */
  accent: string;
  /** Preenchimento suave da área (tom claro). */
  soft: string;
}

/** Nome de tema pronto ou paleta customizada. */
export type StLineChartTheme =
  StLineChartThemeName | StLineChartThemeColors;

/**
 * O que a série desenha: `"line"` = só linha, `"area"` = só
 * preenchimento (linha oculta), `"line-area"` = linha + preenchimento.
 */
export type StLineChartVariant = "line" | "line-area" | "area";

const LINE_CHART_THEMES: Record<
  StLineChartThemeName,
  StLineChartThemeColors
> = {
  sky: { line: "#075985", accent: "#0284c7", soft: "#e0f2fe" },
  green: { line: "#166534", accent: "#16a34a", soft: "#dcfce7" },
  teal: { line: "#115e59", accent: "#0d9488", soft: "#ccfbf1" },
  violet: { line: "#5b21b6", accent: "#8b5cf6", soft: "#ede9fe" },
  blue: { line: "#1e40af", accent: "#3b82f6", soft: "#dbeafe" },
  amber: { line: "#92400e", accent: "#f59e0b", soft: "#fef3c7" },
  rose: { line: "#9f1239", accent: "#f43f5e", soft: "#ffe4e6" },
};

/** Ordem dos temas aplicados às séries sem tema quando há várias séries. */
export const ST_LINE_CHART_THEME_CYCLE: StLineChartThemeName[] = [
  "sky",
  "rose",
  "amber",
  "green",
  "violet",
  "teal",
  "blue",
];

function resolveTheme(theme: StLineChartTheme): StLineChartThemeColors {
  return typeof theme === "string"
    ? (LINE_CHART_THEMES[theme] ?? LINE_CHART_THEMES.violet)
    : theme;
}

/** Cores das pílulas de valor por modo claro/escuro. */
const POINT_LABEL_COLORS = {
  light: { bg: "#ffffff", text: "#1f2937" },
  dark: { bg: "#171717", text: "#f5f5f5" },
} as const;

export interface StLineChartValueZone {
  /**
   * Limite inferior **inclusivo** (`gte`). Omitido = -infinito.
   * O valor exatamente na fronteira cai nesta faixa.
   */
  min?: number;
  /** Limite superior **exclusivo** (`lt`). Omitido = +infinito. */
  max?: number;
  color: string;
}

export interface StLineChartAverageLineStyle {
  /** Cor do tracejado. Padrão = `accent` do tema da série. */
  color?: string;
  type?: "solid" | "dashed" | "dotted";
  width?: number;
  opacity?: number;
}

export type StLineChartAverageLabelPosition =
  | "start"
  | "middle"
  | "end"
  | "insideStart"
  | "insideStartTop"
  | "insideStartBottom"
  | "insideMiddle"
  | "insideMiddleTop"
  | "insideMiddleBottom"
  | "insideEnd"
  | "insideEndTop"
  | "insideEndBottom";

export interface StLineChartAverageLabelConfig {
  /**
   * Exibe o rótulo sobre a linha da média.
   * Padrão = `false` (compat com versões <= 0.1.4).
   */
  show?: boolean;
  /** Posição do rótulo no ECharts. Padrão = `"insideEndTop"`. */
  position?: StLineChartAverageLabelPosition;
  /**
   * Texto do rótulo. String = template do ECharts (`"{b}: {c}"`).
   * Função = `(média, averageLabel) => texto`.
   * Padrão = `` `${averageLabel}: ${formatValue(average)}` ``.
   */
  formatter?: string | ((average: number, averageLabel: string) => string);
  color?: string;
  backgroundColor?: string;
  fontSize?: number;
  fontWeight?: "normal" | "bold" | "bolder" | "lighter" | number;
  padding?: number | number[];
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
}

export interface StLineChartAverageLineConfig {
  /**
   * Exibe a linha da média. Padrão = `true` (quando `average` é finito).
   * Use `false` para esconder a linha sem mexer no `average`.
   */
  show?: boolean;
  /** Estilo do tracejado. Padrão = `{ type: "dashed", color: accent }`. */
  lineStyle?: StLineChartAverageLineStyle;
  /** Rótulo da linha. Padrão = escondido (`show: false`). */
  label?: StLineChartAverageLabelConfig;
  /**
   * Símbolos das pontas do markLine (ex.: `"none"`).
   * Omitido = comportamento atual do ECharts.
   */
  symbol?: string | string[];
}

export interface StLineChartSeriesItem {
  name?: string;
  values: Array<number | null>;
  /** Tema da linha. Padrão = `theme` geral. */
  theme?: StLineChartTheme;
  /** Faixas de cor por valor. Padrão = `valueZones` geral. */
  valueZones?: StLineChartValueZone[];
  /** Só linha, só área ou linha + área. Padrão = `variant` geral. */
  variant?: StLineChartVariant;
  /** Média da linha tracejada. Padrão = média dos valores. `null` = esconde. */
  average?: number | null;
  averageLabel?: string;
  /** Estilo/label da linha da média. Padrão = `averageLine` geral. */
  averageLine?: StLineChartAverageLineConfig;
}

function finiteValues(values: Array<number | null>): number[] {
  return values.filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
}

export interface StLineChartOptionsConfig {
  labels: string[];
  series: StLineChartSeriesItem[];
  theme?: StLineChartTheme;
  formatValue?: (value: number) => string;
  formatPointLabel?: (value: number) => string;
  /** Faixas de cor padrão p/ séries sem `valueZones` próprio. */
  valueZones?: StLineChartValueZone[];
  /** Padrão p/ séries sem `variant` próprio. */
  variant?: StLineChartVariant;
  /** Média padrão p/ séries sem `average` próprio. `null` = esconde. */
  average?: number | null;
  /** Rótulo padrão p/ séries sem `averageLabel` próprio. */
  averageLabel?: string;
  /** Config padrão da linha da média p/ séries sem `averageLine` próprio. */
  averageLine?: StLineChartAverageLineConfig;
  axisName?: string;
  /**
   * Temas aplicados, em ciclo, às séries sem `theme` próprio. Tem
   * prioridade sobre `theme` (ex.: `ST_LINE_CHART_THEME_CYCLE`).
   */
  themeCycle?: StLineChartTheme[];
  /** Modo de cor do fundo (texto, eixos, pílulas e área). Padrão = `"light"`. */
  colorMode?: "light" | "dark";
  /** `false` desliga animações (ex.: `prefers-reduced-motion`). */
  animation?: boolean;
  /** Padrões (decal) nas áreas para não depender só da cor. */
  decal?: boolean;
}

/** Formato padrão pt-BR (até 2 casas): evita floats longos no eixo. */
export const defaultLineChartFormatValue = (value: number): string =>
  value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

const defaultFormatValue = defaultLineChartFormatValue;

/** Média efetiva da série (própria > geral > média dos valores). `null`/NaN = sem média. */
export function resolveLineSeriesAverage(
  item: Pick<StLineChartSeriesItem, "average" | "values">,
  averageDefault: number | null | undefined,
): number | null {
  if (item.average !== undefined) return item.average;
  // `null` geral esconde a média (antes caía no cálculo automático).
  if (averageDefault !== undefined) return averageDefault;
  const valid = finiteValues(item.values);
  return valid.length > 0
    ? valid.reduce((sum, v) => sum + v, 0) / valid.length
    : null;
}

export function buildStLineChartOption(
  config: StLineChartOptionsConfig,
): EChartsOption {
  const {
    labels,
    series,
    theme = "violet",
    formatValue = defaultFormatValue,
    formatPointLabel,
    valueZones: valueZonesDefault,
    variant: variantDefault,
    average: averageDefault,
    averageLabel: averageLabelDefault = "Média",
    averageLine: averageLineDefault,
    axisName,
    themeCycle,
    colorMode = "light",
    animation,
    decal = false,
  } = config;
  const isDark = colorMode === "dark";
  const t = chartThemeTokens(isDark);
  const pointLabel = isDark ? POINT_LABEL_COLORS.dark : POINT_LABEL_COLORS.light;
  const formatPoint = formatPointLabel ?? formatValue;
  const allValues = series.flatMap((s) => finiteValues(s.values));
  const resolveSeries = (item: StLineChartSeriesItem, index: number) => {
    const palette = resolveTheme(
      item.theme ??
        (themeCycle && themeCycle.length > 0
          ? themeCycle[index % themeCycle.length]
          : theme),
    );
    const average = resolveLineSeriesAverage(item, averageDefault);
    return {
      name: item.name ?? "Série",
      values: item.values,
      palette,
      average,
      averageLabel: item.averageLabel ?? averageLabelDefault,
      averageLine: item.averageLine ?? averageLineDefault ?? {},
      valueZones: item.valueZones ?? valueZonesDefault ?? [],
      variant: item.variant ?? variantDefault ?? "line-area",
    };
  };
  const resolved = series.map(resolveSeries);
  const visualMaps = resolved.flatMap((r, seriesIndex) =>
    r.valueZones.length > 0
      ? [
          {
            show: false,
            type: "piecewise" as const,
            // Dimensão do valor (0 = categoria, 1 = valor).
            dimension: 1,
            seriesIndex,
            pieces: r.valueZones.map((z) => ({
              ...(z.min !== undefined ? { gte: z.min } : {}),
              ...(z.max !== undefined ? { lt: z.max } : {}),
              color: z.color,
            })),
          },
        ]
      : [],
  );

  const option: EChartsOption = {
    aria: buildChartAriaOption({ decal }),
    ...(animation !== undefined ? { animation } : {}),
    tooltip: {
      trigger: "axis",
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBorder,
      textStyle: { color: t.tooltipText },
      formatter: (params: CallbackDataParams | CallbackDataParams[]) => {
        const list = (Array.isArray(params) ? params : [params]) as Array<{
          value?: unknown;
          name?: unknown;
          seriesName?: string;
        }>;
        const [first, ...rest] = list;
        if (!first) return "";
        const rowOf = (point: (typeof list)[number]) => ({
          label:
            typeof point.seriesName === "string" ? point.seriesName : "Série",
          value:
            typeof point.value === "number" ? formatValue(point.value) : "—",
        });
        const head = rowOf(first);
        return buildChartTooltip({
          title: String(first.name ?? ""),
          seriesName: head.label,
          value: head.value,
          extraRows: rest.map(rowOf),
        });
      },
    },
    ...(series.length > 1 ? { legend: {} } : {}),
    ...(visualMaps.length > 0 ? { visualMap: visualMaps } : {}),
    grid: { top: "13%", bottom: "8%", left: "5%", right: "4%" },
    xAxis: {
      type: "category",
      data: labels,
      boundaryGap: false,
      axisLabel: { color: t.mutedText },
      axisLine: { lineStyle: { color: t.axisLine } },
    },
    yAxis: {
      type: "value",
      ...(axisName
        ? {
            name: axisName,
            nameLocation: "middle",
            nameGap: 65,
            nameTextStyle: { fontSize: 12, fontWeight: "bold", color: t.text },
          }
        : {}),
      axisLabel: {
        color: t.mutedText,
        formatter: (value: number) => formatValue(value),
      },
      splitLine: { lineStyle: { color: t.splitLine } },
      ...(allValues.length > 0
        ? (() => {
            const minRaw = Math.min(...allValues);
            const maxRaw = Math.max(...allValues);
            const margin = (maxRaw - minRaw || Math.abs(maxRaw) || 1) * 0.2;
            // Séries só com valores >= 0 não ganham eixo negativo artificial.
            const min = minRaw >= 0 ? Math.max(0, minRaw - margin) : minRaw - margin;
            return { min, max: maxRaw + margin };
          })()
        : {}),
      splitNumber: 6,
    },
    series: resolved.map(
      ({
        name,
        values,
        palette,
        average,
        averageLabel,
        averageLine,
        valueZones,
        variant,
      }) => {
        const showAverage = averageLine.show ?? true;
        const hasAverage =
          showAverage &&
          typeof average === "number" &&
          Number.isFinite(average);
        const labelCfg = averageLine.label ?? {};
        const showAverageLabel = labelCfg.show ?? false;
        const customFormatter = labelCfg.formatter;
        const averageLabelFormatter =
          typeof customFormatter === "string"
            ? customFormatter
            : typeof customFormatter === "function"
              ? () =>
                  (customFormatter as (
                    average: number,
                    averageLabel: string,
                  ) => string)(average as number, averageLabel)
              : () => `${averageLabel}: ${formatValue(average as number)}`;
        const averageLineStyle = averageLine.lineStyle ?? {};
        return {
        type: "line",
        name,
        smooth: true,
        data: values.map((value, index) => ({
          value,
          label: {
            position:
              index >= values.length - 2 &&
              typeof value === "number" &&
              typeof average === "number" &&
              value < average
                ? "bottom"
                : "top",
          },
        })),
        color: palette.accent,
        // Sem `color` explícito quando há faixas: o ECharts usa
        // "a cor do lineStyle primeiro" e ignoraria o gradiente
        // posicional do visualMap na linha.
        // `variant: "area"` oculta a linha (só preenchimento).
        lineStyle: {
          ...(valueZones.length > 0 ? {} : { color: palette.line }),
          width: 2,
          ...(variant === "area" ? { opacity: 0 } : {}),
        },
        ...(variant === "line"
          ? {}
          : {
              areaStyle: {
                color: {
                  type: "linear",
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  // No escuro o tom "soft" (claro) brilharia demais: a área
                  // esmaece para transparente.
                  colorStops: isDark
                    ? [
                        { offset: 0, color: hexWithAlpha(palette.accent, 0.55) },
                        { offset: 1, color: hexWithAlpha(palette.accent, 0.04) },
                      ]
                    : [
                        { offset: 0, color: palette.accent },
                        { offset: 1, color: palette.soft },
                      ],
                },
              },
            }),
        symbol: "diamond",
        symbolSize: 10,
        label: {
          show: true,
          formatter: (params: { value?: unknown }) =>
            typeof params.value === "number" ? formatPoint(params.value) : "",
          backgroundColor: pointLabel.bg,
          color: pointLabel.text,
          padding: [4, 8],
          borderRadius: 8,
          borderColor: palette.accent,
          borderWidth: 1,
          borderType: "solid",
        },
        labelLayout: { hideOverlap: true },
        ...(hasAverage
          ? {
              markLine: {
                silent: false,
                ...(averageLine.symbol !== undefined
                  ? { symbol: averageLine.symbol }
                  : {}),
                tooltip: {
                  trigger: "item" as const,
                  formatter: () =>
                    buildChartTooltip({
                      title: averageLabel,
                      seriesName: name,
                      value: formatValue(average as number),
                    }),
                },
                data: [
                  {
                    yAxis: average,
                    label: {
                      show: showAverageLabel,
                      ...(showAverageLabel
                        ? {
                            position: labelCfg.position ?? "insideEndTop",
                            formatter: averageLabelFormatter,
                            backgroundColor:
                              labelCfg.backgroundColor ?? pointLabel.bg,
                            color: labelCfg.color ?? pointLabel.text,
                            padding: labelCfg.padding ?? [4, 8],
                            borderRadius: labelCfg.borderRadius ?? 8,
                            borderColor:
                              labelCfg.borderColor ?? palette.accent,
                            borderWidth: labelCfg.borderWidth ?? 1,
                            ...(labelCfg.fontSize !== undefined
                              ? { fontSize: labelCfg.fontSize }
                              : {}),
                            ...(labelCfg.fontWeight !== undefined
                              ? { fontWeight: labelCfg.fontWeight }
                              : {}),
                          }
                        : {}),
                    },
                    lineStyle: {
                      type: averageLineStyle.type ?? "dashed",
                      color: averageLineStyle.color ?? palette.accent,
                      width: averageLineStyle.width ?? 2,
                      ...(averageLineStyle.opacity !== undefined
                        ? { opacity: averageLineStyle.opacity }
                        : {}),
                    },
                  },
                ],
              },
            }
          : {}),
        };
      }),
  };
  themeChartLegend(option, isDark);
  return option;
}

/** Converte `#rrggbb`/`#rgb` em `rgba()`; outras cores voltam como estão. */
function hexWithAlpha(color: string, alpha: number): string {
  const hex = color.trim();
  const full =
    /^#[0-9a-f]{3}$/i.test(hex)
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  if (!/^#[0-9a-f]{6}$/i.test(full)) return color;
  const r = Number.parseInt(full.slice(1, 3), 16);
  const g = Number.parseInt(full.slice(3, 5), 16);
  const b = Number.parseInt(full.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export interface StLineChartDescribeConfig {
  labels: string[];
  series: StLineChartSeriesItem[];
  formatValue?: (value: number) => string;
  average?: number | null;
  averageLabel?: string;
  averageLine?: StLineChartAverageLineConfig;
}

/** Descrição textual pt-BR do `StLineChart` (usada no `aria-describedby`). */
export function describeStLineChart({
  labels,
  series,
  formatValue = defaultFormatValue,
  average,
  averageLabel = "Média",
  averageLine,
}: StLineChartDescribeConfig): string {
  const named = series.map((s, index) => ({
    name: s.name ?? (series.length > 1 ? `Série ${index + 1}` : "Série"),
    values: s.values,
  }));
  const extra = series.flatMap((s, index) => {
    const show = (s.averageLine ?? averageLine)?.show ?? true;
    const value = resolveLineSeriesAverage(s, average);
    if (!show || typeof value !== "number" || !Number.isFinite(value)) return [];
    const label = s.averageLabel ?? averageLabel;
    return [
      series.length > 1
        ? `${label} de ${named[index]?.name}: ${formatValue(value)}.`
        : `${label}: ${formatValue(value)}.`,
    ];
  });
  return describeCartesianChart({
    kind: "Gráfico de linhas",
    labels,
    series: named,
    formatValue,
    extra,
  });
}

/** Tabela de dados (linhas = rótulos, colunas = séries) do `StLineChart`. */
export function buildStLineChartDataTable({
  labels,
  series,
  caption,
  formatValue = defaultFormatValue,
}: {
  labels: string[];
  series: StLineChartSeriesItem[];
  caption: string;
  formatValue?: (value: number) => string;
}): StChartDataTable | null {
  return buildCartesianDataTable({
    caption,
    rowHeader: "Período",
    labels,
    series: series.map((s, index) => ({
      name: s.name ?? (series.length > 1 ? `Série ${index + 1}` : "Série"),
      values: s.values,
    })),
    formatValue: (value) => formatValue(value),
  });
}
