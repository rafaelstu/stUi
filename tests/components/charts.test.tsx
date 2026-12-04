import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../a11y";

type Opt = Record<string, any>;
const captured: { option?: Opt; props?: Record<string, any> } = {};

// ECharts precisa de canvas real: captura a `option` e renderiza um placeholder.
vi.mock("echarts-for-react", () => ({
  default: (props: Record<string, any>) => {
    captured.option = props.option;
    captured.props = props;
    return <div data-testid="echarts" />;
  },
}));

const { StBarChart } = await import("@/components/charts/st-bar-chart");
const { StLineChart } = await import("@/components/charts/st-line-chart");
const { StDonutChart } = await import("@/components/charts/st-donut-chart");
const { StPyramidChart } = await import("@/components/charts/st-pyramid-chart");
const { StChartFrame } = await import("@/components/charts/st-chart-frame");
const { buildStBarChartOption, buildStBarChartDataTable, describeStBarChart } = await import("@/components/charts/st-bar-chart-options");
const { buildStDonutChartOption, buildStDonutChartDataTable, formatDonutPercent } = await import("@/components/charts/st-donut-chart-options");
const { buildStLineChartOption } = await import("@/components/charts/st-line-chart-options");
const { buildPyramidChartOption, isPyramidChartEmpty } = await import("@/components/charts/st-pyramid-chart-options");
const { hasNoChartData, joinPtBr } = await import("@/components/charts/chart-a11y");

const barData = { labels: ["Jan", "Fev", "Mar"], series: [{ name: "Vendas", data: [10, 20, 30] }] };
const list = (v: unknown) => (Array.isArray(v) ? v : [v]);

beforeEach(() => {
  captured.option = undefined;
  captured.props = undefined;
});

describe("builders de option", () => {
  it("barras: uma série por item, eixos e meta", () => {
    const option = buildStBarChartOption({ data: barData, meta: 15, metaLabel: "Meta" }) as Opt;
    const series = list(option.series);
    expect(series[0].type).toBe("bar");
    expect(series[0].data).toHaveLength(3);
    expect(JSON.stringify(option)).toContain("markLine");
  });

  it("barras: horizontal troca os eixos e empilhado compartilha stack", () => {
    const option = buildStBarChartOption({
      data: { labels: ["a", "b"], series: [{ name: "x", stack: "s", data: [1, 2] }, { name: "y", stack: "s", data: [3, 4] }] },
      orientation: "horizontal",
    }) as Opt;
    expect(list(option.yAxis)[0].type).toBe("category");
    expect(list(option.series).map((s: Opt) => s.stack)).toEqual(["s", "s"]);
  });

  it("barras: descrição e tabela em pt-BR", () => {
    expect(describeStBarChart({ data: barData, orientation: "vertical" })).toMatch(/Vendas/);
    const table = buildStBarChartDataTable({ data: barData, caption: "Vendas" });
    expect(table?.rows).toHaveLength(3);
    expect(table?.columns).toEqual(["Vendas"]);
  });

  it("linha: gera série line com área na variante padrão", () => {
    const option = buildStLineChartOption({ labels: ["a", "b"], series: [{ name: "s", values: [1, 2] }] }) as Opt;
    expect(list(option.series)[0].type).toBe("line");
  });

  it("rosca: percentuais e tabela", () => {
    expect(formatDonutPercent(25, 100)).toMatch(/25/);
    const data = [{ name: "A", value: 1 }, { name: "B", value: 3 }];
    const option = buildStDonutChartOption({ data }) as Opt;
    expect(list(option.series)[0].type).toBe("pie");
    expect(buildStDonutChartDataTable({ data, caption: "c" })?.rows).toHaveLength(2);
  });

  it("pirâmide: detecta vazio e gera option", () => {
    const data = { labels: ["0-9"], left: { name: "H", data: [1] }, right: { name: "M", data: [2] } };
    expect(isPyramidChartEmpty(data)).toBe(false);
    expect(isPyramidChartEmpty(undefined)).toBe(true);
    const option = buildPyramidChartOption({ data }, { isDark: false, width: 600 }) as Opt;
    expect(list(option.series)[0].data).toHaveLength(1);
  });

  it("utilitários de acessibilidade", () => {
    expect(joinPtBr(["a", "b", "c"])).toBe("a, b e c");
    expect(hasNoChartData([{ name: "x", values: [null, null] }])).toBe(true);
    expect(hasNoChartData([{ name: "x", values: [1] }])).toBe(false);
  });
});

describe("componentes de gráfico", () => {
  it("StBarChart passa a option ao ECharts e expõe role=img com nome", () => {
    render(<StBarChart data={barData} ariaLabel="Vendas mensais" />);
    expect(screen.getByRole("img", { name: "Vendas mensais" })).toBeInTheDocument();
    expect(list(captured.option?.series)[0].type).toBe("bar");
    expect(screen.getByRole("table", { hidden: true })).toBeInTheDocument();
  });

  it("showDataTable=false remove a tabela", () => {
    render(<StBarChart data={barData} showDataTable={false} />);
    expect(screen.queryByRole("table", { hidden: true })).toBeNull();
  });

  it("registra o handler de clique só quando há onChartClick", () => {
    const { rerender } = render(<StBarChart data={barData} />);
    expect(captured.props?.onEvents).toBeUndefined();
    const onChartClick = vi.fn();
    rerender(<StBarChart data={barData} onChartClick={onChartClick} />);
    captured.props?.onEvents.click({ name: "Jan" });
    expect(onChartClick).toHaveBeenCalledWith({ name: "Jan" });
  });

  it("loading: aria-busy e anúncio de status", () => {
    const { container } = render(<StBarChart data={barData} loading loadingText="Carregando vendas" />);
    expect(container.querySelector("[aria-busy=true]")).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Carregando vendas");
  });

  it("sem dados: mostra emptyText", () => {
    render(<StBarChart data={{ labels: [], series: [] }} emptyText="Nada aqui" />);
    expect(screen.getByText("Nada aqui")).toBeInTheDocument();
  });

  it("StLineChart, StDonutChart e StPyramidChart renderizam com option", () => {
    render(<StLineChart data={{ labels: ["a"], series: [{ name: "s", values: [1] }] }} />);
    expect(captured.option).toBeTruthy();
    render(<StDonutChart data={[{ name: "A", value: 1 }]} />);
    expect(list(captured.option?.series)[0].type).toBe("pie");
    render(<StPyramidChart data={{ labels: ["a"], left: { name: "H", data: [1] }, right: { name: "M", data: [1] } }} />);
    expect(captured.option).toBeTruthy();
  });

  it("StChartFrame usa aria-labelledby quando informado", () => {
    render(
      <>
        <h2 id="t">Título</h2>
        <StChartFrame label="x" labelledBy="t" description="desc"><span /></StChartFrame>
      </>,
    );
    const img = screen.getByRole("img", { name: "Título" });
    expect(img).toHaveAccessibleDescription("desc");
  });

  it("não tem violações de acessibilidade (axe)", async () => {
    const { container } = render(
      <>
        <StBarChart data={barData} ariaLabel="Barras" />
        <StLineChart data={{ labels: ["a"], series: [{ name: "s", values: [1] }] }} ariaLabel="Linhas" />
        <StDonutChart data={[{ name: "A", value: 1 }]} ariaLabel="Rosca" />
        <StPyramidChart ariaLabel="Pirâmide" data={{ labels: ["a"], left: { name: "H", data: [1] }, right: { name: "M", data: [1] } }} />
        <StBarChart data={{ labels: [], series: [] }} ariaLabel="Vazio" />
        <StBarChart data={barData} ariaLabel="Carregando" loading />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
