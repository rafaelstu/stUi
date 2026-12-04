import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StBarListCard } from "@/components/st-bar-list-card";
import { StMetricBarList, metricBarValueText } from "@/components/st-metric-bar-list";
import { StIndicatorCard, indicatorTrendTone } from "@/components/st-indicator-card";
import { expectNoA11yViolations } from "../a11y";

const items = [
  { label: "Curitiba", value: 90 },
  { label: "Recife", value: 45 },
];

describe("StBarListCard", () => {
  it("renderiza linhas com barras de progresso e valores pt-BR", () => {
    render(<StBarListCard title="Ocupação" items={items} maxValue={100} />);
    expect(screen.getByRole("heading", { name: "Ocupação" })).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
    expect(screen.getByText("90,0")).toBeInTheDocument();
  });

  it("barRole=meter usa meter", () => {
    render(<StBarListCard title="x" items={items} barRole="meter" />);
    expect(screen.getAllByRole("meter")).toHaveLength(2);
  });

  it("onItemClick transforma linhas em botões", async () => {
    const onItemClick = vi.fn();
    render(<StBarListCard title="x" items={items} onItemClick={onItemClick} />);
    await userEvent.click(screen.getByRole("button", { name: /Recife/ }));
    expect(onItemClick).toHaveBeenCalledWith(items[1], 1);
  });

  it("mostra emptyText sem itens", () => {
    render(<StBarListCard items={[]} emptyText="Nada" />);
    expect(screen.getByText("Nada")).toBeInTheDocument();
  });

  it("sem violações de acessibilidade", async () => {
    const { container } = render(<StBarListCard title="Ocupação" items={items} target={60} onItemClick={() => {}} />);
    await expectNoA11yViolations(container);
  });
});

describe("StMetricBarList", () => {
  const list = { title: "Pagamentos", maxValue: 100, items: [{ label: "Pix", value: 40, valueLabel: { value: "40", percentage: "40%" } }] };

  it("renderiza métricas e barra com aria-valuetext", () => {
    render(<StMetricBarList metrics={[{ title: "Total", text: "10" }]} list={list} />);
    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Pix" })).toHaveAttribute("aria-valuetext", "40 (40%)");
  });

  it("metricBarValueText prioriza ariaValueText e formata pt-BR", () => {
    expect(metricBarValueText({ label: "a", value: 1, ariaValueText: "um" })).toBe("um");
    expect(metricBarValueText({ label: "a", value: 1234.5 })).toBe("1.234,5");
  });

  it("clique e variante empilhada", async () => {
    const onItemClick = vi.fn();
    render(<StMetricBarList list={{ ...list, variant: "stacked", onItemClick }} barRole="meter" />);
    await userEvent.click(screen.getByRole("button", { name: /Pix/ }));
    expect(onItemClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("meter")).toBeInTheDocument();
  });

  it("sem violações de acessibilidade", async () => {
    const { container } = render(<StMetricBarList metrics={[{ title: "Total", text: "10" }]} list={{ ...list, target: 60, onItemClick: () => {} }} />);
    await expectNoA11yViolations(container);
  });
});

describe("StIndicatorCard", () => {
  it("mostra título, valor e variação com texto para leitores de tela", () => {
    render(<StIndicatorCard title="Faturamento" value="R$ 10" trend={{ direction: "up", label: "+5%" }} />);
    expect(screen.getByText("R$ 10")).toBeInTheDocument();
    expect(screen.getByText(/Aumento de/)).toBeInTheDocument();
  });

  it("indicatorTrendTone respeita positiveIsGood", () => {
    expect(indicatorTrendTone("up")).toBe("good");
    expect(indicatorTrendTone("up", false)).toBe("bad");
    expect(indicatorTrendTone("down", false)).toBe("good");
    expect(indicatorTrendTone("neutral")).toBe("neutral");
  });

  it("onClick: um único botão de cartão, acionável por teclado", async () => {
    const onClick = vi.fn();
    render(<StIndicatorCard title="Pedidos" value="3" onClick={onClick} />);
    const button = screen.getByRole("button", { name: /Pedidos/ });
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("ícone com modal abre o diálogo sem disparar o onClick do card", async () => {
    const onClick = vi.fn();
    render(<StIndicatorCard title="NPS" value="72" iconSrc={<span>i</span>} textModal="Explicação" onClick={onClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Interpretação de NPS" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent("Explicação");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading: não é clicável e marca aria-busy", () => {
    const onClick = vi.fn();
    const { container } = render(<StIndicatorCard title="x" loading onClick={onClick} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("[aria-busy=true]")).not.toBeNull();
  });

  it("sem controles interativos aninhados (axe nested-interactive)", async () => {
    const { container } = render(
      <StIndicatorCard title="NPS" value="72" iconSrc={<span>i</span>} textModal="Explicação" onClick={() => {}} isSelected trend={{ direction: "down", label: "-2%" }} />,
    );
    await expectNoA11yViolations(container);
  });
});
