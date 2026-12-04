import type { EChartsOption } from "echarts";
import type {
  CallbackDataParams,
  ECElementEvent,
} from "echarts/types/dist/shared";
import deepmerge from "deepmerge";
import {
  CHART_EMPTY_DESCRIPTION,
  buildChartAriaOption,
  chartThemeTokens,
  type StChartDataTable,
} from "./chart-a11y";

export type StPyramidChartClickParams = ECElementEvent;

export type StPyramidChartTheme = "light" | "dark";

export interface StPyramidChartDataItem {
  /** Valor da faixa. Nulo, não finito ou negativo é exibido como zero. */
  value: number | null;
  /** Texto do rótulo ao lado da barra. Substitui o valor formatado. */
  label?: string;
  /** Cor da barra desta faixa. Tem prioridade sobre a cor da série. */
  color?: string;
  /** Linhas extras no tooltip, abaixo do valor desta série. */
  tooltip?: string | string[];
}

export type StPyramidChartDataValue =
  | number
  | null
  | StPyramidChartDataItem;

export interface StPyramidChartSeries {
  /** Nome da série (aparece na legenda e no tooltip). */
  name: string;
  /**
   * Um valor por item de `labels`, na mesma ordem. Use um objeto para dar
   * rótulo, cor ou linhas de tooltip próprios a uma faixa.
   * Valores nulos, não finitos ou negativos são exibidos como zero.
   */
  data: StPyramidChartDataValue[];
  /** Cor das barras da série. */
  color?: string;
}

export interface StPyramidChartData {
  /** Categorias. O primeiro item fica na base da pirâmide. */
  labels: string[];
  /** Série do lado esquerdo (barras crescem para a esquerda). */
  left: StPyramidChartSeries;
  /** Série do lado direito (barras crescem para a direita). */
  right: StPyramidChartSeries;
}

export interface StPyramidChartOptionInput {
  data?: StPyramidChartData;
  /** Formata os valores das barras, do tooltip e dos totais. Padrão: `pt-BR`. */
  formatValue?: (value: number) => string;
  /** Exibe o valor ao lado de cada barra. Padrão: `true`. */
  showValues?: boolean;
  /** Exibe a legenda abaixo do gráfico. Padrão: `true`. */
  showLegend?: boolean;
  /** Exibe o total de cada série na legenda. Padrão: `true`. */
  showTotals?: boolean;
  /** Largura da coluna central dos rótulos, em pixels. Padrão: `64`. */
  labelWidth?: number;
  /** Largura das barras, em pixels ou porcentagem. Padrão: `"70%"`. */
  barWidth?: number | string;
  /** Coloca o primeiro item de `labels` no topo. Padrão: `false`. */
  inverse?: boolean;
  /** Configuração do ECharts. Faz merge com a configuração base. */
  chartConfig?: EChartsOption;
}

export interface StPyramidChartBuildContext {
  isDark: boolean;
  /** Largura do gráfico em pixels. `0` = ainda sem medida. */
  width: number;
  /** `false` desliga animações (ex.: `prefers-reduced-motion`). */
  animation?: boolean;
  /** Padrões (decal) nas barras para não depender só da cor. */
  decal?: boolean;
}

export const PYRAMID_DEFAULT_LEFT_COLOR = "#3b6fd8";
export const PYRAMID_DEFAULT_RIGHT_COLOR = "#e0709f";

const PYRAMID_TEXT_THEME = {
  light: { value: "#1f2937", category: "#6b7280", legend: "#4b5563" },
  dark: { value: "#f5f5f5", category: "#a3a3a3", legend: "#d4d4d4" },
} as const;

/** Espaço nas pontas para os rótulos de valor fora das barras. */
const VALUE_LABEL_SPACE = 56;
const EDGE_SPACE = 8;
const LEGEND_SPACE = 32;

const defaultFormatValue = (value: number): string =>
  value.toLocaleString("pt-BR");

export function sanitizePyramidValue(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : 0;
}

interface NormalizedItem {
  value: number;
  label?: string;
  color?: string;
  tooltip: string[];
}

function normalizeItem(
  item: StPyramidChartDataValue | undefined,
): NormalizedItem {
  if (typeof item === "number") {
    return { value: sanitizePyramidValue(item), tooltip: [] };
  }
  if (typeof item !== "object" || item === null) {
    return { value: 0, tooltip: [] };
  }
  return {
    value: sanitizePyramidValue(item.value),
    label: item.label,
    color: item.color,
    tooltip:
      item.tooltip === undefined
        ? []
        : Array.isArray(item.tooltip)
          ? item.tooltip
          : [item.tooltip],
  };
}

function seriesItems(
  series: StPyramidChartSeries | undefined,
  count: number,
): NormalizedItem[] {
  return Array.from({ length: count }, (_, index) =>
    normalizeItem(series?.data[index]),
  );
}

function seriesData(items: NormalizedItem[]) {
  return items.map((item) =>
    item.color ? { value: item.value, itemStyle: { color: item.color } } : item.value,
  );
}

/** Monta a option do ECharts para o `StPyramidChart`. */
export function buildPyramidChartOption(
  {
    data,
    formatValue = defaultFormatValue,
    showValues = true,
    showLegend = true,
    showTotals = true,
    labelWidth = 64,
    barWidth = "70%",
    inverse = false,
    chartConfig,
  }: StPyramidChartOptionInput,
  { isDark, width, animation, decal = false }: StPyramidChartBuildContext,
): EChartsOption {
  const t = isDark ? PYRAMID_TEXT_THEME.dark : PYRAMID_TEXT_THEME.light;
  const tokens = chartThemeTokens(isDark);
  const labels = data?.labels ?? [];
  const leftItems = seriesItems(data?.left, labels.length);
  const rightItems = seriesItems(data?.right, labels.length);
  const leftValues = leftItems.map((item) => item.value);
  const rightValues = rightItems.map((item) => item.value);
  const leftName = data?.left.name ?? "";
  const rightName = data?.right.name ?? "";
  const leftColor = data?.left.color ?? PYRAMID_DEFAULT_LEFT_COLOR;
  const rightColor = data?.right.color ?? PYRAMID_DEFAULT_RIGHT_COLOR;
  const totals: Record<string, number> = {
    [leftName]: leftValues.reduce((sum, value) => sum + value, 0),
    [rightName]: rightValues.reduce((sum, value) => sum + value, 0),
  };
  const maxValue = Math.max(0, ...leftValues, ...rightValues);
  const axisMax = maxValue > 0 ? maxValue : 1;

  // Nomes iguais nas duas séries não podem compartilhar o total da legenda.
  const leftTotal = totals[leftName] ?? 0;
  const rightTotal = rightName === leftName
    ? rightValues.reduce((sum, value) => sum + value, 0)
    : (totals[rightName] ?? 0);

  // Sem medida, a coluna central usa porcentagem; com medida, usa `labelWidth`.
  const halfGap: number | string =
    width > 0 ? width / 2 + labelWidth / 2 : "56%";
  // Rótulos de valor ficam fora das barras: reserva espaço pelo maior texto
  // (estimativa de ~7px por caractere em negrito 12px).
  const longestLabel = Math.max(
    0,
    ...[...leftItems, ...rightItems].map(
      (item) => (item.label ?? formatValue(item.value)).length,
    ),
  );
  const outerSpace = showValues
    ? Math.max(VALUE_LABEL_SPACE, longestLabel * 7 + 12)
    : EDGE_SPACE;
  const bottom = showLegend ? LEGEND_SPACE : EDGE_SPACE;

  const valueLabel = (position: "left" | "right", items: NormalizedItem[]) => ({
    show: showValues,
    position,
    color: t.value,
    fontWeight: "bold" as const,
    formatter: (params: CallbackDataParams) => {
      const item = items[params.dataIndex];
      return item?.label ?? formatValue(item?.value ?? 0);
    },
  });

  const tooltipLines = (name: string, item: NormalizedItem | undefined) => [
    `${name}: ${formatValue(item?.value ?? 0)}`,
    ...(item?.tooltip ?? []).map((line) => `  ${line}`),
  ];

  const categoryAxis = {
    type: "category" as const,
    data: labels,
    inverse,
    axisLine: { show: false },
    axisTick: { show: false },
  };

  const valueAxis = {
    type: "value" as const,
    min: 0,
    max: axisMax,
    show: false,
  };

  const baseOption: EChartsOption = {
    aria: buildChartAriaOption({ decal }),
    ...(animation !== undefined ? { animation } : {}),
    grid: [
      { left: outerSpace, right: halfGap, top: EDGE_SPACE, bottom },
      { left: halfGap, right: outerSpace, top: EDGE_SPACE, bottom },
    ],
    xAxis: [
      { ...valueAxis, gridIndex: 0, inverse: true },
      { ...valueAxis, gridIndex: 1 },
    ],
    yAxis: [
      {
        ...categoryAxis,
        gridIndex: 0,
        position: "right",
        axisLabel: {
          align: "center",
          margin: labelWidth / 2,
          color: t.category,
        },
      },
      { ...categoryAxis, gridIndex: 1, axisLabel: { show: false } },
    ],
    axisPointer: { link: [{ yAxisIndex: "all" }] },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      // O modo richText evita interpretar nomes e valores como HTML.
      renderMode: "richText",
      backgroundColor: tokens.tooltipBg,
      borderColor: tokens.tooltipBorder,
      textStyle: { color: tokens.tooltipText },
      formatter: (params: CallbackDataParams | CallbackDataParams[]) => {
        const items = Array.isArray(params) ? params : [params];
        const first = items[0];
        if (!first) return "";
        const index = first.dataIndex;
        return [
          String(first.name ?? ""),
          ...tooltipLines(leftName, leftItems[index]),
          ...tooltipLines(rightName, rightItems[index]),
        ].join("\n");
      },
    },
    legend: {
      show: showLegend,
      bottom: 0,
      icon: "roundRect",
      itemWidth: 12,
      itemHeight: 12,
      data: [leftName, rightName],
      textStyle: { color: t.legend },
      formatter: (name: string) =>
        showTotals
          ? `${name} (${formatValue(name === leftName ? leftTotal : rightTotal)})`
          : name,
    },
    series: [
      {
        name: leftName,
        type: "bar",
        xAxisIndex: 0,
        yAxisIndex: 0,
        barWidth,
        data: seriesData(leftItems),
        itemStyle: { color: leftColor, borderRadius: [4, 4, 4, 4] },
        label: valueLabel("left", leftItems),
      },
      {
        name: rightName,
        type: "bar",
        xAxisIndex: 1,
        yAxisIndex: 1,
        barWidth,
        data: seriesData(rightItems),
        itemStyle: { color: rightColor, borderRadius: [4, 4, 4, 4] },
        label: valueLabel("right", rightItems),
      },
    ],
  };

  const merged = deepmerge<EChartsOption>(baseOption, chartConfig ?? {}, {
    arrayMerge: (_target, source) => source,
  });
  if (animation !== undefined) merged.animation = animation;
  return merged;
}

function pyramidTotals(data: StPyramidChartData | undefined) {
  const labels = data?.labels ?? [];
  const sum = (series: StPyramidChartSeries | undefined) =>
    seriesItems(series, labels.length).reduce((acc, item) => acc + item.value, 0);
  return { left: sum(data?.left), right: sum(data?.right) };
}

/** `true` quando não há nenhuma faixa com valor maior que zero. */
export function isPyramidChartEmpty(data: StPyramidChartData | undefined): boolean {
  const totals = pyramidTotals(data);
  return (data?.labels.length ?? 0) === 0 || totals.left + totals.right <= 0;
}

/** Descrição textual pt-BR do `StPyramidChart`. */
export function describeStPyramidChart({
  data,
  formatValue = defaultFormatValue,
}: Pick<StPyramidChartOptionInput, "data" | "formatValue">): string {
  const labels = data?.labels ?? [];
  const leftName = data?.left.name || "Esquerda";
  const rightName = data?.right.name || "Direita";
  const kind = `Gráfico de pirâmide comparando ${leftName} e ${rightName}`;
  if (isPyramidChartEmpty(data)) return `${kind}. ${CHART_EMPTY_DESCRIPTION}`;
  const totals = pyramidTotals(data);
  const peak = (series: StPyramidChartSeries | undefined) => {
    const items = seriesItems(series, labels.length);
    let best = 0;
    items.forEach((item, index) => {
      if (item.value > (items[best]?.value ?? 0)) best = index;
    });
    return `${labels[best]} (${formatValue(items[best]?.value ?? 0)})`;
  };
  return (
    `${kind} em ${labels.length.toLocaleString("pt-BR")} ${labels.length === 1 ? "faixa" : "faixas"}, ` +
    `de ${labels[0]} a ${labels[labels.length - 1]}. ` +
    `Total de ${leftName}: ${formatValue(totals.left)}; maior faixa: ${peak(data?.left)}. ` +
    `Total de ${rightName}: ${formatValue(totals.right)}; maior faixa: ${peak(data?.right)}.`
  );
}

/** Tabela de dados (faixa, série esquerda, série direita) do `StPyramidChart`. */
export function buildStPyramidChartDataTable({
  data,
  caption,
  formatValue = defaultFormatValue,
}: Pick<StPyramidChartOptionInput, "data" | "formatValue"> & {
  caption: string;
}): StChartDataTable | null {
  const labels = data?.labels ?? [];
  if (labels.length === 0) return null;
  const left = seriesItems(data?.left, labels.length);
  const right = seriesItems(data?.right, labels.length);
  return {
    caption,
    rowHeader: "Faixa",
    columns: [data?.left.name || "Esquerda", data?.right.name || "Direita"],
    rows: labels.map((label, index) => ({
      header: label,
      cells: [
        left[index]?.label ?? formatValue(left[index]?.value ?? 0),
        right[index]?.label ?? formatValue(right[index]?.value ?? 0),
      ],
    })),
  };
}
