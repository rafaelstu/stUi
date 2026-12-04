import type { EChartsOption, PieSeriesOption } from "echarts";
import type { CallbackDataParams } from "echarts/types/dist/shared";
import deepmerge from "deepmerge";
import { buildBarPalette } from "@/utils/colorInterpolation";
import {
  CHART_EMPTY_DESCRIPTION,
  buildChartAriaOption,
  chartThemeTokens,
  type StChartDataTable,
} from "./chart-a11y";

export interface StDonutChartDataItem {
  name: string;
  /** Valores finitos e não negativos. Valores inválidos são exibidos como zero. */
  value: number;
  color?: string;
}

export interface StDonutChartColorRange {
  from: string;
  to: string;
}

export type StDonutChartTheme = "light" | "dark";

export interface StDonutChartOptionsConfig {
  data?: StDonutChartDataItem[];
  name?: string;
  colors?: string[];
  colorRange?: StDonutChartColorRange;
  radius?: [number | string, number | string];
  showLegend?: boolean;
  showLabels?: boolean;
  showTotal?: boolean;
  totalLabel?: string;
  formatValue?: (value: number) => string;
  chartConfig?: EChartsOption;
  isDark?: boolean;
  /** `false` desliga animações (ex.: `prefers-reduced-motion`). */
  animation?: boolean;
  /** Padrões (decal) nas fatias para não depender só da cor. */
  decal?: boolean;
}

export const ST_DONUT_CHART_DEFAULT_COLOR_RANGE: StDonutChartColorRange = {
  from: "#583894",
  to: "#9476cb",
};

/** Formato padrão pt-BR (até 2 casas). */
export const defaultDonutFormatValue = (value: number): string =>
  value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

/** Percentual pt-BR com 1 casa (ex.: `12,5%`). */
export function formatDonutPercent(value: number, total: number): string {
  const percent = total > 0 ? (value / total) * 100 : 0;
  return `${percent.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

/** Cores de texto/legenda/borda por tema (fundo claro = card branco, escuro = card `#171717`). */
const DONUT_TEXT_THEME = {
  light: {
    sliceBorder: "#ffffff",
    label: "#374151",
    labelHalo: "#ffffff",
    labelLine: "#9ca3af",
    legendText: "#374151",
    legendPageIcon: "#2f4554",
    legendPageIconInactive: "#aaaaaa",
    legendPageText: "#6b7280",
    totalValue: "#1f2937",
    totalLabel: "#6b7280",
  },
  dark: {
    sliceBorder: "#171717",
    label: "#e5e7eb",
    labelHalo: "#171717",
    labelLine: "#737373",
    legendText: "#d4d4d4",
    legendPageIcon: "#e5e7eb",
    legendPageIconInactive: "#525252",
    legendPageText: "#a3a3a3",
    totalValue: "#fafafa",
    totalLabel: "#a3a3a3",
  },
} as const;

/** Normaliza os itens: valores inválidos ou negativos viram zero. */
export function normalizeDonutItems(data: StDonutChartDataItem[] | undefined) {
  return (data ?? []).map((item) => ({
    name: item.name,
    value: Number.isFinite(item.value) && item.value >= 0 ? item.value : 0,
    color: item.color,
  }));
}

/** Monta a option do ECharts para o `StDonutChart`. Função pura. */
export function buildStDonutChartOption({
  data,
  name = "Distribuição",
  colors,
  colorRange = ST_DONUT_CHART_DEFAULT_COLOR_RANGE,
  radius = ["55%", "75%"],
  showLegend = true,
  showLabels = true,
  showTotal = true,
  totalLabel = "Total",
  formatValue = defaultDonutFormatValue,
  chartConfig,
  isDark = false,
  animation,
  decal = false,
}: StDonutChartOptionsConfig): EChartsOption {
  const t = isDark ? DONUT_TEXT_THEME.dark : DONUT_TEXT_THEME.light;
  const tokens = chartThemeTokens(isDark);
  const normalized = normalizeDonutItems(data);
  const items = normalized.map((item) => ({
    name: item.name,
    value: item.value,
    ...(item.color ? { itemStyle: { color: item.color } } : {}),
  }));
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const centerY = showLegend ? "45%" : "50%";
  const series: PieSeriesOption = {
    name,
    type: "pie",
    // Sem dados quem fala é o emptyText do StChartFrame; o anel vazio ficaria por baixo dele.
    showEmptyCircle: false,
    radius,
    center: ["50%", centerY],
    stillShowZeroSum: false,
    itemStyle: { borderRadius: 6, borderColor: t.sliceBorder, borderWidth: 2 },
    label: {
      show: showLabels,
      // Percentual em pt-BR (o `{d}` do ECharts usa ponto decimal).
      formatter: (params: CallbackDataParams) => {
        const value = typeof params.value === "number" ? params.value : 0;
        return `${params.name}\n${formatDonutPercent(value, total)}`;
      },
      color: t.label,
      textBorderColor: t.labelHalo,
      textBorderWidth: 3,
    },
    labelLine: { show: showLabels, lineStyle: { color: t.labelLine } },
    labelLayout: { hideOverlap: true },
    emphasis: { scaleSize: 5 },
    data: items,
  };
  const baseOption: EChartsOption = {
    aria: buildChartAriaOption({ decal }),
    ...(animation !== undefined ? { animation } : {}),
    color: colors ?? buildBarPalette(colorRange.from, colorRange.to, items.length),
    tooltip: {
      trigger: "item",
      // O modo richText evita interpretar nomes e valores como HTML.
      renderMode: "richText",
      backgroundColor: tokens.tooltipBg,
      borderColor: tokens.tooltipBorder,
      textStyle: { color: tokens.tooltipText },
      formatter: (params: CallbackDataParams | CallbackDataParams[]) => {
        const item = Array.isArray(params) ? params[0] : params;
        if (!item) return "";
        const value = typeof item.value === "number" ? item.value : 0;
        return `${item.name}\n${formatValue(value)} (${formatDonutPercent(value, total)})`;
      },
    },
    legend: {
      show: showLegend,
      type: "scroll",
      bottom: 0,
      icon: "circle",
      textStyle: { color: t.legendText },
      pageIconColor: t.legendPageIcon,
      pageIconInactiveColor: t.legendPageIconInactive,
      pageTextStyle: { color: t.legendPageText },
    },
    // Sem valores, o centro fica livre para a mensagem de "sem dados".
    ...(showTotal && total > 0
      ? {
          graphic: [
            {
              type: "group" as const,
              left: "center",
              top: centerY,
              bounding: "raw" as const,
              silent: true,
              children: [
                {
                  type: "text" as const,
                  style: {
                    text: formatValue(total),
                    x: 0,
                    y: -10,
                    align: "center" as const,
                    verticalAlign: "middle" as const,
                    fontSize: 24,
                    fontWeight: "bold" as const,
                    fill: t.totalValue,
                  },
                },
                {
                  type: "text" as const,
                  style: {
                    text: totalLabel,
                    x: 0,
                    y: 18,
                    align: "center" as const,
                    verticalAlign: "middle" as const,
                    fontSize: 12,
                    fill: t.totalLabel,
                  },
                },
              ],
            },
          ],
        }
      : {}),
    series: [series],
  };
  const merged = deepmerge<EChartsOption>(baseOption, chartConfig ?? {}, {
    arrayMerge: (_target, source) => source,
  });
  if (animation !== undefined) merged.animation = animation;
  return merged;
}

/** Descrição textual pt-BR do `StDonutChart`. */
export function describeStDonutChart({
  data,
  name,
  totalLabel = "Total",
  formatValue = defaultDonutFormatValue,
}: {
  data?: StDonutChartDataItem[];
  name?: string;
  totalLabel?: string;
  formatValue?: (value: number) => string;
}): string {
  const items = normalizeDonutItems(data);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const kind = name ? `Gráfico de rosca "${name}"` : "Gráfico de rosca";
  if (items.length === 0 || total <= 0) return `${kind}. ${CHART_EMPTY_DESCRIPTION}`;
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const top = sorted
    .slice(0, 3)
    .map((item) => `${item.name} com ${formatValue(item.value)} (${formatDonutPercent(item.value, total)})`);
  const slices = `${items.length.toLocaleString("pt-BR")} ${items.length === 1 ? "fatia" : "fatias"}`;
  return (
    `${kind} com ${slices}. ${totalLabel}: ${formatValue(total)}. ` +
    `${sorted.length > 1 ? "Maiores fatias" : "Fatia"}: ${top.join("; ")}.`
  );
}

/** Tabela de dados (categoria, valor, percentual) do `StDonutChart`. */
export function buildStDonutChartDataTable({
  data,
  caption,
  formatValue = defaultDonutFormatValue,
}: {
  data?: StDonutChartDataItem[];
  caption: string;
  formatValue?: (value: number) => string;
}): StChartDataTable | null {
  const items = normalizeDonutItems(data);
  if (items.length === 0) return null;
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return {
    caption,
    rowHeader: "Categoria",
    columns: ["Valor", "Percentual"],
    rows: items.map((item) => ({
      header: item.name,
      cells: [formatValue(item.value), formatDonutPercent(item.value, total)],
    })),
  };
}
