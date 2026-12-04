import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

import type { EChartsOption, EChartsType } from "echarts";
import EChartsReact from "echarts-for-react";
import type { ZRColor } from "echarts/types/dist/shared";
import { useHtmlDarkMode } from "@/hooks/use-html-dark-mode";
import {
  buildChartLoadingOption,
  hasNoChartData,
  usePrefersReducedMotion,
  fitChartToContainer,
  type StChartA11yProps,
} from "./chart-a11y";
import { StChartFrame } from "./st-chart-frame";
import {
  barDataItemValue,
  buildStBarChartDataTable,
  buildStBarChartOption,
  describeStBarChart,
  type StBarChartClickParams,
  type StBarChartColorRange,
  type StBarChartMetaLineConfig,
  type StBarChartSelectedBar,
  type StBarChartSelectionItem,
  type StBarChartSeriesItem,
  type StBarChartValueContext,
} from "./st-bar-chart-options";

// Reexporta os tipos (antes definidos aqui) para manter os imports antigos.
export type {
  StBarChartClickParams,
  StBarChartColorRange,
  StBarChartDataItem,
  StBarChartDataValue,
  StBarChartMetaLabelConfig,
  StBarChartMetaLineConfig,
  StBarChartMetaLineLabelPosition,
  StBarChartMetaLineStyle,
  StBarChartSelectionItem,
  StBarChartSeriesItem,
  StBarChartValueContext,
} from "./st-bar-chart-options";

export interface StBarChartProps extends StChartA11yProps {
  chartConfig?: EChartsOption;
  renderer?: "canvas" | "svg";
  className?: string;
  style?: CSSProperties;
  data?: {
    labels: string[];
    series: StBarChartSeriesItem[];
  };
  onChartClick?: (params: StBarChartClickParams) => void;
  /**
   * Cor (ou paleta por série) das barras. Usada quando `colorRange` não é
   * informado; também colore a seleção e a linha da meta.
   */
  color?: ZRColor | ZRColor[];
  /** Uma cor por barra (ou por série, se empilhado) interpolada de `from` a `to`. */
  colorRange?: StBarChartColorRange;
  orientation?: "vertical" | "horizontal";
  selectionMode?: "single" | "multiple";
  onSelectionChange?: (selection: StBarChartSelectionItem[]) => void;
  /** Formata rótulos, tooltip, meta, descrição e tabela acessível. */
  valueFormatter?: (
    value: number | null,
    context: StBarChartValueContext,
  ) => string;
  /** Valor da meta (linha de referência). `null`/`undefined` = sem linha. */
  meta?: number | null;
  /** Rótulo da meta. Padrão = `"Meta"`. */
  metaLabel?: string;
  /** Config da linha da meta. Padrão = `{ show: true }` quando `meta` é finito. */
  metaLine?: StBarChartMetaLineConfig;
  /**
   * Força o tema claro/escuro das cores de texto e eixos.
   * Padrão = segue a classe `dark` do `<html>`.
   */
  theme?: "light" | "dark";
}

type DataZoomOption = NonNullable<EChartsOption["dataZoom"]>;

function sameSelection(
  a: StBarChartSelectionItem[],
  b: StBarChartSelectionItem[],
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (item, index) =>
        item.seriesIndex === b[index]?.seriesIndex &&
        item.dataIndex === b[index]?.dataIndex,
    )
  );
}

export const StBarChart = ({
  chartConfig,
  renderer,
  className,
  style,
  data,
  onChartClick,
  color,
  colorRange,
  orientation = "vertical",
  selectionMode,
  onSelectionChange,
  valueFormatter,
  meta,
  metaLabel,
  metaLine,
  theme,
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
}: StBarChartProps) => {
  const isDark = useHtmlDarkMode(theme);
  const prefersReducedMotion = usePrefersReducedMotion();
  const animation = animationProp ?? (prefersReducedMotion ? false : undefined);
  const [selectedBars, setSelectedBars] = useState<StBarChartSelectedBar[]>([]);
  const prevSelectionRef = useRef<StBarChartSelectionItem[]>([]);
  // O `notMerge` recria a option a cada seleção. Guardar o dataZoom atual
  // evita que o gráfico volte para o `start`/`end` original do chartConfig.
  const [dataZoomRange, setDataZoomRange] = useState<DataZoomOption | null>(
    null,
  );
  const [chartInstance, setChartInstance] = useState<EChartsType | null>(null);

  const handleChartReady = useCallback((instance: EChartsType) => {
    setChartInstance(instance);
    fitChartToContainer(instance);
  }, []);

  useEffect(() => {
    if (!onSelectionChange) return;
    const total = data?.labels.length ?? 0;
    const seriesCount = data?.series.length ?? 0;
    const enriched = selectedBars
      .filter(
        (sel) =>
          sel.seriesIndex >= 0 &&
          sel.seriesIndex < seriesCount &&
          sel.dataIndex >= 0 &&
          sel.dataIndex < total,
      )
      .map((sel) => ({
        seriesIndex: sel.seriesIndex,
        dataIndex: sel.dataIndex,
        seriesName: data?.series[sel.seriesIndex]?.name,
        name: data?.labels[sel.dataIndex],
        value: barDataItemValue(
          data?.series[sel.seriesIndex]?.data[sel.dataIndex],
        ),
      }));
    if (!sameSelection(prevSelectionRef.current, enriched)) {
      prevSelectionRef.current = enriched;
      onSelectionChange(enriched);
    }
  }, [data, onSelectionChange, selectedBars]);

  const option = useMemo<EChartsOption>(
    () =>
      buildStBarChartOption({
        data,
        chartConfig,
        color,
        colorRange,
        orientation,
        selectionMode,
        selectedBars,
        valueFormatter,
        meta,
        metaLabel,
        metaLine,
        dataZoomRange,
        isDark,
        animation,
        decal,
      }),
    [
      animation,
      chartConfig,
      color,
      colorRange,
      data,
      dataZoomRange,
      decal,
      isDark,
      meta,
      metaLabel,
      metaLine,
      orientation,
      selectedBars,
      selectionMode,
      valueFormatter,
    ],
  );

  const label = ariaLabel ?? "Gráfico de barras";
  const description = useMemo(
    () =>
      ariaDescription ??
      describeStBarChart({ data, orientation, valueFormatter, meta, metaLabel }),
    [ariaDescription, data, meta, metaLabel, orientation, valueFormatter],
  );
  const table = useMemo(
    () =>
      showDataTable
        ? buildStBarChartDataTable({
            data,
            caption: dataTableCaption ?? label,
            valueFormatter,
          })
        : null,
    [data, dataTableCaption, label, showDataTable, valueFormatter],
  );
  const isEmpty = useMemo(
    () =>
      (data?.labels.length ?? 0) === 0 ||
      hasNoChartData(
        (data?.series ?? []).map((s) => ({
          name: "",
          values: s.data.map((item) => barDataItemValue(item)),
        })),
      ),
    [data],
  );

  const opts = useMemo(
    () => ({
      renderer:
        renderer ?? (data && data.labels.length > 1000 ? "canvas" : "svg"),
    }),
    [data, renderer],
  );
  const loadingOption = useMemo(() => buildChartLoadingOption(isDark), [isDark]);

  const handleClick = useMemo(() => {
    if (selectionMode === undefined && onChartClick === undefined) {
      return undefined;
    }
    return (params: StBarChartClickParams) => {
      if (selectionMode !== undefined) {
        const { seriesIndex, dataIndex } = params;
        // Só barras alteram a seleção (não a linha da meta nem a legenda).
        if (
          params.componentType === "series" &&
          typeof seriesIndex === "number" &&
          typeof dataIndex === "number"
        ) {
          const clicked = { seriesIndex, dataIndex };
          if (chartInstance && !chartInstance.isDisposed()) {
            const currentDataZoom = chartInstance.getOption().dataZoom;
            if (currentDataZoom !== undefined) {
              setDataZoomRange(currentDataZoom as DataZoomOption);
            }
          }
          setSelectedBars((prev) => {
            const alreadySelected = prev.some(
              (sel) =>
                sel.seriesIndex === clicked.seriesIndex &&
                sel.dataIndex === clicked.dataIndex,
            );
            if (alreadySelected) {
              return prev.filter(
                (sel) =>
                  !(
                    sel.seriesIndex === clicked.seriesIndex &&
                    sel.dataIndex === clicked.dataIndex
                  ),
              );
            }
            return selectionMode === "multiple"
              ? [...prev, clicked]
              : [clicked];
          });
        }
      }
      onChartClick?.(params);
    };
  }, [chartInstance, onChartClick, selectionMode]);

  const onEvents = useMemo(
    () => (handleClick ? { click: handleClick } : undefined),
    [handleClick],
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
        onChartReady={handleChartReady}
        showLoading={loading}
        loadingOption={loadingOption}
      />
    </StChartFrame>
  );
};
