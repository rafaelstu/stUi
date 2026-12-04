import EChartsReact from "echarts-for-react";
import type { EChartsOption } from "echarts";
import type { ECElementEvent } from "echarts/types/dist/shared";
import { useMemo } from "react";
import type { CSSProperties } from "react";
import { useHtmlDarkMode } from "@/hooks/use-html-dark-mode";
import {
  buildChartLoadingOption,
  usePrefersReducedMotion,
  fitChartToContainer,
  type StChartA11yProps,
} from "./chart-a11y";
import { StChartFrame } from "./st-chart-frame";
import {
  ST_DONUT_CHART_DEFAULT_COLOR_RANGE,
  buildStDonutChartDataTable,
  buildStDonutChartOption,
  defaultDonutFormatValue,
  describeStDonutChart,
  type StDonutChartColorRange,
  type StDonutChartDataItem,
  type StDonutChartTheme,
} from "./st-donut-chart-options";

// Reexporta os tipos (antes definidos aqui) para manter os imports antigos.
export type {
  StDonutChartColorRange,
  StDonutChartDataItem,
  StDonutChartTheme,
} from "./st-donut-chart-options";

export type StDonutChartClickParams = ECElementEvent;

export interface StDonutChartProps extends StChartA11yProps {
  data?: StDonutChartDataItem[];
  /** Nome da série. Também é o nome acessível padrão do gráfico. */
  name?: string;
  /** Paleta explícita; tem prioridade sobre `colorRange`. */
  colors?: string[];
  /** Uma cor sólida por fatia, interpolada de `from` até `to`. */
  colorRange?: StDonutChartColorRange;
  /** Raios interno e externo, em pixels ou porcentagem. */
  radius?: [number | string, number | string];
  showLegend?: boolean;
  showLabels?: boolean;
  showTotal?: boolean;
  totalLabel?: string;
  /** Formata total, tooltip, descrição e tabela. Padrão = `pt-BR`. */
  formatValue?: (value: number) => string;
  /**
   * Força o tema das cores de texto, legenda e bordas.
   * Por padrão, segue a classe `dark` do `<html>` (padrão Tailwind)
   * e reage a trocas em tempo real.
   */
  theme?: StDonutChartTheme;
  chartConfig?: EChartsOption;
  renderer?: "canvas" | "svg";
  className?: string;
  style?: CSSProperties;
  onChartClick?: (params: StDonutChartClickParams) => void;
}

export const StDonutChart = ({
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
  theme,
  chartConfig,
  renderer,
  className,
  style,
  onChartClick,
  ariaLabel,
  ariaLabelledBy,
  ariaDescription,
  decal = false,
  showDataTable = true,
  dataTableCaption,
  animation: animationProp,
  loading = false,
  loadingText,
  emptyText,
}: StDonutChartProps) => {
  const rangeFrom = colorRange.from;
  const rangeTo = colorRange.to;
  const isDark = useHtmlDarkMode(theme);
  const prefersReducedMotion = usePrefersReducedMotion();
  const animation = animationProp ?? (prefersReducedMotion ? false : undefined);
  const [radiusInner, radiusOuter] = radius;
  const option = useMemo<EChartsOption>(
    () =>
      buildStDonutChartOption({
        data,
        name,
        colors,
        colorRange: { from: rangeFrom, to: rangeTo },
        radius: [radiusInner, radiusOuter],
        showLegend,
        showLabels,
        showTotal,
        totalLabel,
        formatValue,
        chartConfig,
        isDark,
        animation,
        decal,
      }),
    [
      data,
      name,
      colors,
      rangeFrom,
      rangeTo,
      radiusInner,
      radiusOuter,
      showLegend,
      showLabels,
      showTotal,
      totalLabel,
      formatValue,
      chartConfig,
      isDark,
      animation,
      decal,
    ],
  );

  const label = ariaLabel ?? `Gráfico de rosca: ${name}`;
  const description = useMemo(
    () =>
      ariaDescription ??
      describeStDonutChart({ data, name, totalLabel, formatValue }),
    [ariaDescription, data, formatValue, name, totalLabel],
  );
  const table = useMemo(
    () =>
      showDataTable
        ? buildStDonutChartDataTable({
            data,
            caption: dataTableCaption ?? label,
            formatValue,
          })
        : null,
    [data, dataTableCaption, formatValue, label, showDataTable],
  );
  const isEmpty =
    (data ?? []).length === 0 ||
    !(data ?? []).some((item) => Number.isFinite(item.value) && item.value > 0);

  const opts = useMemo(() => ({ renderer: renderer ?? "svg" }), [renderer]);
  const loadingOption = useMemo(() => buildChartLoadingOption(isDark), [isDark]);
  const onEvents = useMemo(
    () => (onChartClick ? { click: onChartClick } : undefined),
    [onChartClick],
  );

  return (
    <StChartFrame
      label={label}
      labelledBy={ariaLabelledBy}
      description={description}
      loading={loading}
      loadingText={loadingText}
      empty={isEmpty}
      emptyText={emptyText}
      table={table}
    >
      <EChartsReact
        option={option}
        className={className}
        style={style}
        notMerge
        opts={opts}
        onEvents={onEvents}
        onChartReady={fitChartToContainer}
        showLoading={loading}
        loadingOption={loadingOption}
      />
    </StChartFrame>
  );
};
