import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import EChartsReact from "echarts-for-react";
import { useHtmlDarkMode } from "@/hooks/use-html-dark-mode";
import {
  buildChartLoadingOption,
  usePrefersReducedMotion,
  fitChartToContainer,
  type StChartA11yProps,
} from "./chart-a11y";
import { StChartFrame } from "./st-chart-frame";
import {
  buildPyramidChartOption,
  buildStPyramidChartDataTable,
  describeStPyramidChart,
  isPyramidChartEmpty,
  type StPyramidChartClickParams,
  type StPyramidChartOptionInput,
  type StPyramidChartTheme,
} from "./st-pyramid-chart-options";

export interface StPyramidChartProps
  extends StPyramidChartOptionInput,
    StChartA11yProps {
  /**
   * Força o tema das cores de texto e legenda.
   * Por padrão, segue a classe `dark` do `<html>` e reage a trocas.
   */
  theme?: StPyramidChartTheme;
  renderer?: "canvas" | "svg";
  className?: string;
  style?: CSSProperties;
  onChartClick?: (params: StPyramidChartClickParams) => void;
}

/**
 * Gráfico de pirâmide: duas séries de barras horizontais em lados opostos
 * (ex.: faixa etária por sexo), com os rótulos das categorias no centro.
 */
export const StPyramidChart = ({
  data,
  formatValue,
  showValues,
  showLegend,
  showTotals,
  labelWidth,
  barWidth,
  inverse,
  chartConfig,
  theme,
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
}: StPyramidChartProps) => {
  const isDark = useHtmlDarkMode(theme);
  const prefersReducedMotion = usePrefersReducedMotion();
  const animation = animationProp ?? (prefersReducedMotion ? false : undefined);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  // A coluna central tem largura fixa em pixels; o ECharts só aceita uma
  // unidade por borda do grid, então a posição depende da largura medida.
  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0]?.contentRect.width ?? 0);
      setWidth((prev) => (prev === next ? prev : next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const option = useMemo(
    () =>
      buildPyramidChartOption(
        {
          data,
          formatValue,
          showValues,
          showLegend,
          showTotals,
          labelWidth,
          barWidth,
          inverse,
          chartConfig,
        },
        { isDark, width, animation, decal },
      ),
    [
      data,
      formatValue,
      showValues,
      showLegend,
      showTotals,
      labelWidth,
      barWidth,
      inverse,
      chartConfig,
      isDark,
      width,
      animation,
      decal,
    ],
  );

  const label = ariaLabel ?? "Gráfico de pirâmide";
  const description = useMemo(
    () => ariaDescription ?? describeStPyramidChart({ data, formatValue }),
    [ariaDescription, data, formatValue],
  );
  const table = useMemo(
    () =>
      showDataTable
        ? buildStPyramidChartDataTable({
            data,
            caption: dataTableCaption ?? label,
            formatValue,
          })
        : null,
    [data, dataTableCaption, formatValue, label, showDataTable],
  );
  const loadingOption = useMemo(() => buildChartLoadingOption(isDark), [isDark]);

  const opts = useMemo(() => ({ renderer: renderer ?? "svg" }), [renderer]);
  const onEvents = useMemo(
    () => (onChartClick ? { click: onChartClick } : undefined),
    [onChartClick],
  );

  return (
    <StChartFrame
      ref={wrapperRef}
      label={label}
      labelledBy={ariaLabelledBy}
      description={description}
      loading={loading}
      loadingText={loadingText}
      empty={isPyramidChartEmpty(data)}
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
