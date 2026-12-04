import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../a11y";

vi.mock("echarts-for-react", () => ({
  default: () => <div data-testid="echarts" />,
}));

const { VendasDashboard } = await import("@/demos/dashboards/vendas");
const { FinanceiroDashboard } = await import("@/demos/dashboards/financeiro");
const { RhDashboard } = await import("@/demos/dashboards/rh");
const { OperacoesDashboard } = await import("@/demos/dashboards/operacoes");
const { SaudeDashboard } = await import("@/demos/dashboards/saude");
const { ProjetosDashboard } = await import("@/demos/dashboards/projetos");
const { EducacaoDashboard } = await import("@/demos/dashboards/educacao");
const { AppShellDashboard } = await import("@/demos/dashboards/app-shell");
const { CarregamentoDashboard } = await import("@/demos/dashboards/carregamento");

const casos = [
  ["vendas", VendasDashboard, "Painel comercial"],
  ["financeiro", FinanceiroDashboard, "Painel financeiro"],
  ["rh", RhDashboard, "Painel de pessoas"],
  ["operacoes", OperacoesDashboard, "Painel de operações"],
  ["saude", SaudeDashboard, "Painel assistencial"],
  ["projetos", ProjetosDashboard, "Painel de projetos"],
  ["educacao", EducacaoDashboard, "Painel pedagógico"],
  ["app-shell", AppShellDashboard, "Visão geral do ERP"],
  ["carregamento", CarregamentoDashboard, "Estados de carregamento"],
] as const;

describe("dashboards de exemplo", () => {
  it.each(casos)("%s: título, filtros e sem violações de acessibilidade", async (_id, Dashboard, titulo) => {
    const { container } = render(<Dashboard />);
    expect(screen.getByRole("heading", { level: 3, name: titulo })).toBeInTheDocument();
    expect(screen.getByRole("search", { name: new RegExp(`Filtros: ${titulo}`) })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("carregamento: o botão alterna o estado ocupado", async () => {
    const user = userEvent.setup();
    render(<CarregamentoDashboard />);
    const botao = screen.getByRole("button", { name: "Simular carregamento" });
    await user.click(botao);
    expect(screen.getByRole("region", { name: "Estados de carregamento" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Concluir carregamento" })).toHaveAttribute("aria-pressed", "true");
  });
});
