import EChartsReact from "echarts-for-react";
import type { EChartsOption, EChartsType } from "echarts";
import deepmerge from "deepmerge";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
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
  ST_LINE_CHART_THEME_CYCLE,
  buildStLineChartDataTable,
  describeStLineChart,
  type StLineChartAverageLineConfig,
  type StLineChartClickParams,
  type StLineChartSeriesItem,
  type StLineChartTheme,
  type StLineChartValueZone,
  type StLineChartVariant,
  buildStLineChartOption,
} from "./st-line-chart-options";

export interface StLineChartProps extends StChartA11yProps {
  data?: {
    labels: string[];
    series: StLineChartSeriesItem[];
  };
  /**
   * Tema padrão das séries sem tema próprio. Padrão = `"sky"`; com várias
   * séries e sem `theme`, cada série recebe um tema diferente
   * (`ST_LINE_CHART_THEME_CYCLE`), para que não fiquem com a mesma cor.
   */
  theme?: StLineChartTheme;
  /**
   * Força o modo claro/escuro (texto, eixos, pílulas e área).
   * Padrão = segue a classe `dark` do `<html>`.
   * (`theme` já é a paleta de cores das linhas.)
   */
  colorMode?: "light" | "dark";
  /** Faixas de cor por valor padrão p/ séries sem `valueZones` próprio. */
  valueZones?: StLineChartValueZone[];
  /** Só linha, só área ou linha + área. Padrão = `"line-area"`. */
  variant?: StLineChartVariant;
  /** Formato do eixo y, tooltip e linha da média. */
  formatValue?: (value: number) => string;
  /** Formato das pílulas sobre os pontos. Padrão = `formatValue`. */
  formatPointLabel?: (value: number) => string;
  /** Média da linha tracejada. Padrão = média dos valores. `null` = esconde. */
  average?: number | null;
  averageLabel?: string;
  /** Estilo/label da linha da média. Vale p/ séries sem `averageLine` próprio. */
  averageLine?: StLineChartAverageLineConfig;
  /** Nome do eixo y. */
  axisName?: string;
  /**
   * Id do grupo para tooltips linkados: gráficos com o mesmo `group`
   * mostram o tooltip juntos ao passar o mouse em qualquer um deles
   * (vale para os pontos e para a linha da média).
   * A sincronização é por dado (`seriesIndex`/`dataIndex`), então cada
   * tooltip ancora no ponto do próprio gráfico.
   */
  group?: string;
  chartConfig?: EChartsOption;
  renderer?: "canvas" | "svg";
  className?: string;
  style?: CSSProperties;
  /**
   * Clique no gráfico. Dispara ao clicar em qualquer lugar da área do
   * grid (como o tooltip): usa a coluna mais próxima e a série com o
   * ponto mais próximo do cursor. Cliques na linha da média e na
   * legenda chegam com os parâmetros originais do ECharts.
   */
  onChartClick?: (params: StLineChartClickParams) => void;
}

type AxisPointerSyncParams = {
  seriesIndex?: unknown;
  dataIndex?: unknown;
  dataIndexInside?: unknown;
};

// Instâncias vivas por grupo. A sincronização propaga só
// `{seriesIndex, dataIndex}` (sem x/y): cada gráfico resolve o ponto
// nos próprios dados, então o tooltip ancora no lugar certo.
// (O `echarts.connect` repassa x/y em pixels do gráfico de origem,
// deslocando o tooltip sincronizado.)
const chartGroups = new Map<string, Set<EChartsType>>();
let syncingPointer = false;

function broadcastPointer(
  group: string,
  source: EChartsType,
  action:
    | { type: "updateAxisPointer"; seriesIndex?: number; dataIndex?: number }
    | { type: "hideTip" },
): void {
  if (syncingPointer) return;
  syncingPointer = true;
  try {
    chartGroups.get(group)?.forEach((instance) => {
      if (instance !== source && !instance.isDisposed()) {
        instance.dispatchAction(action);
      }
    });
  } finally {
    syncingPointer = false;
  }
}

export const StLineChart = ({
  data,
  theme,
  colorMode,
  formatValue,
  formatPointLabel,
  valueZones,
  variant,
  average: averageProp,
  averageLabel = "Média",
  averageLine,
  axisName,
  group,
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
}: StLineChartProps) => {
  const isDark = useHtmlDarkMode(colorMode);
  const prefersReducedMotion = usePrefersReducedMotion();
  const animation = animationProp ?? (prefersReducedMotion ? false : undefined);
  const seriesCount = data?.series.length ?? 0;
  const option = useMemo<EChartsOption>(() => {
    const baseOption = buildStLineChartOption({
      labels: data?.labels ?? [],
      series: data?.series ?? [],
      theme: theme ?? "sky",
      themeCycle:
        theme === undefined && seriesCount > 1
          ? ST_LINE_CHART_THEME_CYCLE
          : undefined,
      colorMode: isDark ? "dark" : "light",
      animation,
      decal,
      formatValue,
      formatPointLabel,
      valueZones,
      variant,
      average: averageProp,
      averageLabel,
      averageLine,
      axisName,
    });

    const merged = deepmerge<EChartsOption>(baseOption, chartConfig ?? {}, {
      arrayMerge: (_target, source) => source,
    });
    // Movimento reduzido/prop explícita prevalecem sobre o chartConfig.
    if (animation !== undefined) merged.animation = animation;
    return merged;
  }, [
    data,
    theme,
    seriesCount,
    isDark,
    animation,
    decal,
    formatValue,
    formatPointLabel,
    valueZones,
    variant,
    averageProp,
    averageLabel,
    averageLine,
    axisName,
    chartConfig,
  ]);

  const opts = useMemo(
    () => ({
      renderer:
        renderer ?? (data && data.labels.length > 1000 ? "canvas" : "svg"),
    }),
    [data, renderer],
  );

  const [chartInstance, setChartInstance] = useState<EChartsType | null>(null);

  // O clique no elemento (ponto, pílula, média, legenda) chega primeiro.
  // Se ele já tratou o clique, a área do grid não emite de novo.
  const elementClickHandledRef = useRef(false);

  const onEvents = useMemo(() => {
    if (!onChartClick) return undefined;
    return {
      click: (params: StLineChartClickParams) => {
        // Clique na área preenchida não tem `dataIndex`: o fallback do
        // grid resolve o ponto pela coluna.
        if (
          params.componentType === "series" &&
          typeof params.dataIndex !== "number"
        ) {
          return;
        }
        elementClickHandledRef.current = true;
        onChartClick(params);
      },
    };
  }, [onChartClick]);

  const handleChartReady = useCallback((instance: EChartsType) => {
    setChartInstance(instance);
    fitChartToContainer(instance);
  }, []);

  useEffect(() => {
    if (!chartInstance || !group || chartInstance.isDisposed()) return;
    let members = chartGroups.get(group);
    if (!members) {
      members = new Set();
      chartGroups.set(group, members);
    }
    members.add(chartInstance);

    const handlePointer = (eventParams: unknown) => {
      const params = eventParams as AxisPointerSyncParams;
      const dataIndex =
        typeof params.dataIndex === "number"
          ? params.dataIndex
          : typeof params.dataIndexInside === "number"
            ? params.dataIndexInside
            : undefined;
      if (typeof params.seriesIndex !== "number" || dataIndex === undefined) {
        return;
      }
      broadcastPointer(group, chartInstance, {
        type: "updateAxisPointer",
        seriesIndex: params.seriesIndex,
        dataIndex,
      });
    };
    const handleOut = () => {
      broadcastPointer(group, chartInstance, { type: "hideTip" });
      broadcastPointer(group, chartInstance, { type: "updateAxisPointer" });
    };
    chartInstance.on("updateAxisPointer", handlePointer);
    chartInstance.on("globalout", handleOut);
    return () => {
      chartInstance.off("updateAxisPointer", handlePointer);
      chartInstance.off("globalout", handleOut);
      const current = chartGroups.get(group);
      current?.delete(chartInstance);
      if (current && current.size === 0) chartGroups.delete(group);
    };
  }, [chartInstance, group]);

  // Clique em qualquer lugar do grid, como o tooltip (`trigger: "axis"`):
  // resolve a coluna mais próxima e a série com o ponto mais próximo.
  useEffect(() => {
    if (!chartInstance || !onChartClick || chartInstance.isDisposed()) return;
    const zr = chartInstance.getZr();
    const labels = data?.labels ?? [];
    const series = data?.series ?? [];

    const resolvePoint = (x: number, y: number) => {
      if (labels.length === 0) return null;
      if (!chartInstance.containPixel({ gridIndex: 0 }, [x, y])) return null;
      const coord = chartInstance.convertFromPixel({ gridIndex: 0 }, [x, y]);
      const rawIndex = Array.isArray(coord) ? coord[0] : Number.NaN;
      if (typeof rawIndex !== "number" || !Number.isFinite(rawIndex)) {
        return null;
      }
      const dataIndex = Math.min(
        labels.length - 1,
        Math.max(0, Math.round(rawIndex)),
      );
      let best: {
        seriesIndex: number;
        value: number;
        distance: number;
      } | null = null;
      series.forEach((item, seriesIndex) => {
        const value = item.values[dataIndex];
        if (typeof value !== "number" || !Number.isFinite(value)) return;
        const pixel = chartInstance.convertToPixel({ gridIndex: 0 }, [
          dataIndex,
          value,
        ]);
        const pointY = Array.isArray(pixel) ? pixel[1] : Number.NaN;
        const distance = Number.isFinite(pointY)
          ? Math.abs(pointY - y)
          : Number.POSITIVE_INFINITY;
        if (!best || distance < best.distance) {
          best = { seriesIndex, value, distance };
        }
      });
      if (!best) return null;
      const { seriesIndex, value } = best;
      return { dataIndex, seriesIndex, value };
    };

    const handleZrClick = (event: { offsetX: number; offsetY: number }) => {
      if (elementClickHandledRef.current) {
        elementClickHandledRef.current = false;
        return;
      }
      const point = resolvePoint(event.offsetX, event.offsetY);
      if (!point) return;
      const { dataIndex, seriesIndex, value } = point;
      const seriesName = series[seriesIndex]?.name ?? "Série";
      onChartClick({
        type: "click",
        componentType: "series",
        componentSubType: "line",
        componentIndex: seriesIndex,
        seriesType: "line",
        seriesIndex,
        seriesName,
        name: labels[dataIndex] ?? "",
        dataIndex,
        data: value,
        value,
        event,
      } as unknown as StLineChartClickParams);
    };
    const handleZrMove = (event: { offsetX: number; offsetY: number }) => {
      if (
        chartInstance.containPixel({ gridIndex: 0 }, [
          event.offsetX,
          event.offsetY,
        ])
      ) {
        zr.setCursorStyle("pointer");
      }
    };

    zr.on("click", handleZrClick);
    zr.on("mousemove", handleZrMove);
    return () => {
      if (chartInstance.isDisposed()) return;
      zr.off("click", handleZrClick);
      zr.off("mousemove", handleZrMove);
    };
  }, [chartInstance, data, onChartClick]);

  const label = ariaLabel ?? "Gráfico de linhas";
  const description = useMemo(
    () =>
      ariaDescription ??
      describeStLineChart({
        labels: data?.labels ?? [],
        series: data?.series ?? [],
        formatValue,
        average: averageProp,
        averageLabel,
        averageLine,
      }),
    [ariaDescription, averageLabel, averageLine, averageProp, data, formatValue],
  );
  const table = useMemo(
    () =>
      showDataTable
        ? buildStLineChartDataTable({
            labels: data?.labels ?? [],
            series: data?.series ?? [],
            caption: dataTableCaption ?? label,
            formatValue,
          })
        : null,
    [data, dataTableCaption, formatValue, label, showDataTable],
  );
  const isEmpty =
    (data?.labels.length ?? 0) === 0 ||
    hasNoChartData(
      (data?.series ?? []).map((s) => ({ name: "", values: s.values })),
    );
  const loadingOption = useMemo(() => buildChartLoadingOption(isDark), [isDark]);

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
