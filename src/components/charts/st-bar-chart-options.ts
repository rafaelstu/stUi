import type { EChartsOption } from "echarts";
import type { ECElementEvent, ZRColor } from "echarts/types/dist/shared";
import deepmerge from "deepmerge";
import { buildBarPalette } from "@/utils/colorInterpolation";
import { buildChartTooltip } from "@/utils/chartTooltip";
import {
  buildCartesianDataTable,
  buildChartAriaOption,
  chartThemeTokens,
  describeCartesianChart,
  numericValue,
  themeChartLegend,
  type StChartDataTable,
} from "./chart-a11y";

export type StBarChartClickParams = ECElementEvent;

export interface StBarChartSelectionItem {
  seriesIndex: number;
  dataIndex: number;
  seriesName?: string;
  name?: string;
  value?: number | null;
}

export interface StBarChartValueContext {
  seriesIndex: number;
  dataIndex: number;
  seriesName?: string;
  name?: string;
}

export interface StBarChartDataItem {
  /** Valor do item. */
  value?: number | null;
  /** Estilo do item (ex.: `borderRadius` por barra). */
  itemStyle?: Record<string, unknown>;
  /** Rótulo do item. */
  label?: Record<string, unknown>;
  [key: string]: unknown;
}

export type StBarChartDataValue = number | null | StBarChartDataItem;

export interface StBarChartSeriesItem {
  name?: string;
  data: StBarChartDataValue[];
  stack?: string;
  /** Valor da meta (linha de referência). `null`/`undefined` = sem linha. */
  meta?: number | null;
  /** Rótulo da meta da série. Padrão = `metaLabel` geral. */
  metaLabel?: string;
  /** Config da linha da meta. Padrão = `metaLine` geral. */
  metaLine?: StBarChartMetaLineConfig;
  [key: string]: unknown;
}

export interface StBarChartColorRange {
  from: string;
  to: string;
}

export interface StBarChartMetaLineStyle {
  /** Cor da linha. Padrão = cor da série. */
  color?: string;
  type?: "solid" | "dashed" | "dotted";
  width?: number;
  opacity?: number;
}

export type StBarChartMetaLineLabelPosition =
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

export interface StBarChartMetaLabelConfig {
  /** Exibe o rótulo sobre a linha. Padrão = `false`. */
  show?: boolean;
  /** Posição do rótulo no ECharts. Padrão = `"insideEndTop"`. */
  position?: StBarChartMetaLineLabelPosition;
  /**
   * Texto do rótulo. String = template do ECharts (`"{value}"`).
   * Função = `(valor, label) => texto`.
   * Padrão = `` `${label}: ${valor}` ``.
   */
  formatter?: string | ((value: number, label: string) => string);
  color?: string;
  backgroundColor?: string;
  fontSize?: number;
  fontWeight?: "normal" | "bold" | "bolder" | "lighter" | number;
  padding?: number | number[];
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
}

export interface StBarChartMetaLineConfig {
  /** Exibe a linha da meta. Padrão = `true` quando o valor é finito. */
  show?: boolean;
  /** Estilo do tracejado. Padrão = `{ type: "dashed" }`. */
  lineStyle?: StBarChartMetaLineStyle;
  /** Rótulo da linha. Padrão = escondido (`show: false`). */
  label?: StBarChartMetaLabelConfig;
  /** Símbolos das pontas da linha (ex.: `"none"`). */
  symbol?: string | string[];
}

export interface StBarChartData {
  labels: string[];
  series: StBarChartSeriesItem[];
}

export type StBarChartValueFormatter = (
  value: number | null,
  context: StBarChartValueContext,
) => string;

export interface StBarChartSelectedBar {
  seriesIndex: number;
  dataIndex: number;
}

type DataZoomOption = NonNullable<EChartsOption["dataZoom"]>;

export interface StBarChartOptionsConfig {
  data?: StBarChartData;
  chartConfig?: EChartsOption;
  color?: ZRColor | ZRColor[];
  /**
   * Faixa de cores interpolada. Quando omitida, usa `color`, depois
   * `chartConfig.color` e, por fim, a faixa padrão roxa.
   */
  colorRange?: StBarChartColorRange;
  orientation?: "vertical" | "horizontal";
  selectionMode?: "single" | "multiple";
  /** Barras selecionadas (estado do componente). */
  selectedBars?: StBarChartSelectedBar[];
  valueFormatter?: StBarChartValueFormatter;
  meta?: number | null;
  metaLabel?: string;
  metaLine?: StBarChartMetaLineConfig;
  /** dataZoom atual preservado entre recriações da option. */
  dataZoomRange?: DataZoomOption | null;
  /** Tema claro/escuro das cores de texto e eixos. */
  isDark?: boolean;
  /** `false` desliga animações (ex.: `prefers-reduced-motion`). */
  animation?: boolean;
  /** Padrões (decal) para não depender só da cor. */
  decal?: boolean;
}

export const ST_BAR_CHART_DEFAULT_COLOR_RANGE: StBarChartColorRange = {
  from: "#583894",
  to: "#9476cb",
};

const DIMMED_BAR_COLOR = "#9aa0a6";

/** Número do item (`number` ou `{ value }`). */
export function barDataItemValue(
  item: StBarChartDataValue | undefined,
): number | null {
  return numericValue(item);
}

function defaultBarFormat(value: number | null): string {
  return value === null
    ? "—"
    : value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

function seriesNameOf(series: StBarChartSeriesItem | undefined, index: number) {
  return typeof series?.name === "string" && series.name.length > 0
    ? series.name
    : `Série ${index + 1}`;
}

/** Monta a option do ECharts para o `StBarChart`. Função pura. */
export function buildStBarChartOption({
  data,
  chartConfig,
  color,
  colorRange,
  orientation = "vertical",
  selectionMode,
  selectedBars = [],
  valueFormatter,
  meta,
  metaLabel,
  metaLine,
  dataZoomRange = null,
  isDark = false,
  animation,
  decal = false,
}: StBarChartOptionsConfig): EChartsOption {
  const t = chartThemeTokens(isDark);
  const labels = data?.labels ?? [];
  const horizontal = orientation === "horizontal";
  const axisTheme = {
    axisLabel: { color: t.mutedText },
    axisLine: { lineStyle: { color: t.axisLine } },
    splitLine: { lineStyle: { color: t.splitLine } },
  };

  const tooltipFormatter = valueFormatter
    ? (params: unknown) => {
        const list = (Array.isArray(params) ? params : [params]) as Array<{
          value?: unknown;
          name?: unknown;
          seriesName?: string;
          seriesIndex?: number;
          dataIndex?: number;
        }>;
        const rows = list.map((point) => {
          const seriesIndex = point.seriesIndex ?? 0;
          const label =
            typeof point.seriesName === "string" && point.seriesName.length > 0
              ? point.seriesName
              : `Série ${seriesIndex + 1}`;
          return {
            label,
            value: valueFormatter(numericValue(point.value), {
              seriesIndex,
              dataIndex: point.dataIndex ?? 0,
              seriesName: point.seriesName,
              name: typeof point.name === "string" ? point.name : undefined,
            }),
          };
        });
        const [head, ...rest] = rows;
        if (!head) return "";
        return buildChartTooltip({
          title: String(list[0]?.name ?? ""),
          seriesName: head.label,
          value: head.value,
          extraRows: rest,
        });
      }
    : undefined;

  const baseOption: EChartsOption = {
    aria: buildChartAriaOption({ decal }),
    xAxis: horizontal
      ? { type: "value", ...axisTheme }
      : { type: "category", data: labels, ...axisTheme },
    yAxis: horizontal
      ? {
          type: "category",
          data: labels,
          ...axisTheme,
          axisLabel: {
            color: t.mutedText,
            overflow: "break",
            width: 120,
            height: 40,
            lineOverflow: "truncate",
          },
        }
      : { type: "value", ...axisTheme },
    series: data?.series.map((s) => ({ ...s, type: "bar" })),
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBorder,
      textStyle: { color: t.tooltipText },
      ...(tooltipFormatter ? { formatter: tooltipFormatter } : {}),
    },
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    itemStyle: {
      borderRadius: horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0],
    },
    label: {
      show: true,
      position: horizontal ? "right" : "top",
      color: t.text,
    },
  } as EChartsOption;

  const merged = deepmerge<EChartsOption>(baseOption, chartConfig ?? {}, {
    arrayMerge: (_target, source) => source,
  });

  if (dataZoomRange !== null && merged.dataZoom !== undefined) {
    merged.dataZoom = dataZoomRange;
  }

  const total = labels.length;
  const isStacked =
    data?.series.some(
      (item) => typeof item.stack === "string" && item.stack.length > 0,
    ) ?? false;
  const seriesCount = data?.series.length ?? 0;

  // Precedência das cores: `colorRange` explícito > `color` > `chartConfig.color`
  // > faixa padrão.
  const effectiveRange =
    colorRange ??
    (color === undefined && chartConfig?.color === undefined
      ? ST_BAR_CHART_DEFAULT_COLOR_RANGE
      : undefined);
  // Em barras empilhadas a cor acompanha a seção do stack (série): a base de
  // todas as barras tem a mesma cor e o topo fecha a interpolação.
  const paletteSize = isStacked ? seriesCount : total;
  const palette =
    effectiveRange !== undefined && paletteSize > 0
      ? buildBarPalette(effectiveRange.from, effectiveRange.to, paletteSize)
      : undefined;
  if (palette) {
    merged.color = palette;
  } else if (color !== undefined && colorRange === undefined) {
    merged.color = (Array.isArray(color) ? color : [color]) as EChartsOption["color"];
  }

  const seriesList = (
    Array.isArray(merged.series) ? merged.series : [merged.series]
  ).filter((s) => s !== undefined) as Array<Record<string, unknown>>;

  const activeSelection =
    selectionMode !== undefined
      ? selectedBars.filter(
          (sel) =>
            sel.seriesIndex >= 0 &&
            sel.seriesIndex < seriesList.length &&
            sel.dataIndex >= 0 &&
            sel.dataIndex < total,
        )
      : [];
  const hasSelection = activeSelection.length > 0;

  if (
    palette !== undefined ||
    selectionMode !== undefined ||
    valueFormatter !== undefined
  ) {
    merged.series = seriesList.map((s, seriesIndex) => {
      if (!s || typeof s !== "object") return s;
      if (s.type !== undefined && s.type !== "bar") return s;
      let next = s;
      if (palette !== undefined && next.colorBy === undefined) {
        next = {
          ...next,
          type: "bar",
          colorBy: isStacked ? "series" : "data",
        };
      }
      if (valueFormatter !== undefined && next.label === undefined) {
        const format = valueFormatter;
        next = {
          ...next,
          label: {
            show: true,
            position: horizontal ? "right" : "top",
            color: t.text,
            formatter: (params: {
              value?: unknown;
              seriesIndex?: number;
              dataIndex?: number;
              seriesName?: string;
              name?: unknown;
            }) =>
              format(numericValue(params.value), {
                seriesIndex: params.seriesIndex ?? seriesIndex,
                dataIndex: params.dataIndex ?? 0,
                seriesName: params.seriesName,
                name: typeof params.name === "string" ? params.name : undefined,
              }),
          },
        };
      }
      if (selectionMode !== undefined) {
        next = {
          ...next,
          type: "bar",
          cursor: next.cursor ?? "pointer",
        };
        if (hasSelection && Array.isArray(next.data)) {
          const seriesStyle =
            next.itemStyle && typeof next.itemStyle === "object"
              ? (next.itemStyle as Record<string, unknown>)
              : {};
          const seriesColor =
            (seriesStyle.color as ZRColor | undefined) ??
            (Array.isArray(color) ? color[seriesIndex % color.length] : color);
          next = {
            ...next,
            data: (next.data as unknown[]).map((datum, dataIndex) => {
              if (datum === null || datum === undefined) return datum;
              const isSelected = activeSelection.some(
                (sel) =>
                  sel.seriesIndex === seriesIndex && sel.dataIndex === dataIndex,
              );
              const base =
                typeof datum === "object"
                  ? (datum as Record<string, unknown>)
                  : { value: datum };
              const datumStyle =
                base.itemStyle && typeof base.itemStyle === "object"
                  ? (base.itemStyle as Record<string, unknown>)
                  : {};
              if (!isSelected) {
                return {
                  ...base,
                  itemStyle: { ...datumStyle, color: DIMMED_BAR_COLOR },
                };
              }
              const exactColor =
                palette !== undefined
                  ? palette[isStacked ? seriesIndex : dataIndex]
                  : (seriesColor ?? undefined);
              if (exactColor === undefined) return datum;
              return {
                ...base,
                itemStyle: { ...datumStyle, color: exactColor },
              };
            }),
          };
        }
      }
      return next;
    }) as EChartsOption["series"];
  }

  const metaSeriesList = (
    Array.isArray(merged.series) ? merged.series : [merged.series]
  ).filter((s) => s !== undefined) as Array<Record<string, unknown>>;

  let hasMetaLine = false;

  const seriesWithMeta = metaSeriesList.map((seriesItem, seriesIndex) => {
    const source =
      seriesItem && typeof seriesItem === "object" ? seriesItem : {};
    const effectiveMeta = source.meta !== undefined ? source.meta : meta;
    // A config da série tem prioridade sobre a geral (como documentado).
    const lineConfig =
      (source.metaLine as StBarChartMetaLineConfig | undefined) ?? metaLine;
    const hasMeta =
      (lineConfig?.show ?? true) &&
      typeof effectiveMeta === "number" &&
      Number.isFinite(effectiveMeta);
    if (!hasMeta) {
      return seriesItem;
    }
    hasMetaLine = true;
    const value = effectiveMeta;
    const seriesMetaLabel = String(source.metaLabel ?? metaLabel ?? "Meta");
    const seriesName =
      typeof source.name === "string" ? source.name : `Série ${seriesIndex + 1}`;
    const lineStyle = lineConfig?.lineStyle ?? {};
    const labelConfig = lineConfig?.label ?? {};
    const customMetaFormatter =
      typeof labelConfig.formatter === "function"
        ? labelConfig.formatter
        : undefined;
    const formattedMetaValue =
      typeof valueFormatter === "function"
        ? valueFormatter(value, {
            seriesIndex,
            dataIndex: 0,
            seriesName,
            name: seriesName,
          })
        : String(value);
    const markLine: Record<string, unknown> = {
      silent: false,
      data: [{ [horizontal ? "xAxis" : "yAxis"]: value }],
      lineStyle: {
        type: lineStyle.type ?? "dashed",
        color:
          lineStyle.color ??
          (typeof source.itemStyle === "object" && source.itemStyle !== null
            ? (source.itemStyle as Record<string, unknown>).color
            : undefined) ??
          (palette !== undefined && isStacked
            ? palette[seriesIndex]
            : undefined) ??
          (Array.isArray(color) ? color[seriesIndex % color.length] : color) ??
          "#8b5cf6",
        width: lineStyle.width ?? 2,
        ...(lineStyle.opacity !== undefined
          ? { opacity: lineStyle.opacity }
          : {}),
      },
      tooltip: {
        trigger: "item" as const,
        formatter: () =>
          buildChartTooltip({
            title: seriesMetaLabel,
            seriesName,
            value: formattedMetaValue,
          }),
      },
    };
    if (labelConfig.show ?? false) {
      markLine.label = {
        show: true,
        position: labelConfig.position ?? "insideEndTop",
        formatter: customMetaFormatter
          ? (m: number) => customMetaFormatter(m, seriesMetaLabel)
          : typeof labelConfig.formatter === "string"
            ? labelConfig.formatter.replaceAll("{value}", String(value))
            : () => `${seriesMetaLabel}: ${formattedMetaValue}`,
        color: labelConfig.color ?? t.text,
        backgroundColor: labelConfig.backgroundColor,
        fontSize: labelConfig.fontSize,
        fontWeight: labelConfig.fontWeight,
        padding: labelConfig.padding,
        borderRadius: labelConfig.borderRadius,
        borderColor: labelConfig.borderColor,
        borderWidth: labelConfig.borderWidth,
      };
    }
    if (lineConfig?.symbol !== undefined) {
      markLine.symbol = lineConfig.symbol;
    }
    return { ...seriesItem, markLine };
  });

  if (hasMetaLine) {
    merged.series = seriesWithMeta as EChartsOption["series"];
  }

  themeChartLegend(merged, isDark);
  if (animation !== undefined) merged.animation = animation;

  return merged;
}

export interface StBarChartDescribeConfig {
  data?: StBarChartData;
  orientation?: "vertical" | "horizontal";
  valueFormatter?: StBarChartValueFormatter;
  meta?: number | null;
  metaLabel?: string;
}

function barSeriesForDescription(data: StBarChartData | undefined) {
  return (data?.series ?? []).map((s, index) => ({
    name: seriesNameOf(s, index),
    values: s.data.map((item) => barDataItemValue(item)),
  }));
}

/** Descrição textual pt-BR do `StBarChart` (usada no `aria-describedby`). */
export function describeStBarChart({
  data,
  orientation = "vertical",
  valueFormatter,
  meta,
  metaLabel = "Meta",
}: StBarChartDescribeConfig): string {
  const series = barSeriesForDescription(data);
  const isStacked =
    data?.series.some((s) => typeof s.stack === "string" && s.stack.length > 0) ??
    false;
  const format = (value: number, seriesIndex = 0) =>
    valueFormatter
      ? valueFormatter(value, {
          seriesIndex,
          dataIndex: 0,
          seriesName: series[seriesIndex]?.name,
        })
      : defaultBarFormat(value);
  const extra: string[] = [];
  const metas = (data?.series ?? [])
    .map((s, index) => {
      const value = s.meta !== undefined ? s.meta : meta;
      return typeof value === "number" && Number.isFinite(value)
        ? { value, index, label: s.metaLabel ?? metaLabel }
        : null;
    })
    .filter((m): m is { value: number; index: number; label: string } => m !== null);
  const uniqueMetas = metas.filter(
    (m, i) => metas.findIndex((o) => o.value === m.value && o.label === m.label) === i,
  );
  for (const m of uniqueMetas) {
    extra.push(
      uniqueMetas.length > 1 || series.length > 1
        ? `${m.label} de ${series[m.index]?.name}: ${format(m.value, m.index)}.`
        : `${m.label}: ${format(m.value, m.index)}.`,
    );
  }
  return describeCartesianChart({
    kind: `Gráfico de barras ${orientation === "horizontal" ? "horizontais" : "verticais"}${isStacked ? " empilhadas" : ""}`,
    labels: data?.labels ?? [],
    series,
    formatValue: (value) => format(value),
    extra,
  });
}

/** Tabela de dados (linhas = categorias, colunas = séries) do `StBarChart`. */
export function buildStBarChartDataTable({
  data,
  caption,
  valueFormatter,
}: {
  data?: StBarChartData;
  caption: string;
  valueFormatter?: StBarChartValueFormatter;
}): StChartDataTable | null {
  const series = barSeriesForDescription(data);
  const labels = data?.labels ?? [];
  return buildCartesianDataTable({
    caption,
    labels,
    series,
    formatValue: (value, seriesIndex, dataIndex) =>
      valueFormatter
        ? valueFormatter(value, {
            seriesIndex,
            dataIndex,
            seriesName: series[seriesIndex]?.name,
            name: labels[dataIndex],
          })
        : defaultBarFormat(value),
  });
}
