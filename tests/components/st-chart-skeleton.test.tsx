import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StChartSkeleton } from "@/components/st-chart-skeleton";
import { expectNoA11yViolations } from "../a11y";

describe("StChartSkeleton", () => {
  it("é um status ocupado e acessível", async () => {
    const { container } = render(<StChartSkeleton />);
    expect(screen.getByRole("status", { name: "Carregando gráfico..." })).toHaveAttribute("aria-busy", "true");
    await expectNoA11yViolations(container);
  });

  it("gera o número de barras pedido (vertical)", () => {
    const { container } = render(<StChartSkeleton bars={5} showTitle={false} showAxis={false} />);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(5);
  });

  it("orientação horizontal marca o data-attribute", () => {
    const { container } = render(<StChartSkeleton orientation="horizontal" bars={3} />);
    expect(container.querySelector('[data-slot="st-chart-skeleton"]')).toHaveAttribute("data-orientation", "horizontal");
  });

  it("bars inválido vira zero", () => {
    const { container } = render(<StChartSkeleton bars={-4} showTitle={false} showAxis={false} />);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);
  });

  it("static e decorative", () => {
    const { container } = render(<StChartSkeleton static decorative />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="st-chart-skeleton"]')).toHaveAttribute("aria-hidden", "true");
    container.querySelectorAll('[data-slot="skeleton"]').forEach((b) => expect(b).toHaveClass("animate-none"));
  });
});
