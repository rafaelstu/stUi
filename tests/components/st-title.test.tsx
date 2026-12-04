import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StTitle } from "@/components/st-title";
import { StTitleSkeleton } from "@/components/st-title-skeleton";
import { expectNoA11yViolations } from "../a11y";

describe("StTitle", () => {
  it("renderiza h1 por padrão com descrição e metadados", async () => {
    const { container } = render(
      <StTitle title="Pedidos" description="Lista" metadata="Atualizado" actions={<button>Novo</button>} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Pedidos" })).toBeInTheDocument();
    expect(screen.getByText("Lista")).toBeInTheDocument();
    expect(screen.getByText("Atualizado")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Novo" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("respeita headingLevel e titleId", () => {
    render(<StTitle title="Seção" headingLevel={3} titleId="t" />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveAttribute("id", "t");
  });

  it("ícone é decorativo (aria-hidden) e opcional", () => {
    const { container, rerender } = render(<StTitle title="A" icon={<svg data-testid="i" />} />);
    expect(container.querySelector('[data-slot="st-title-icon"]')).toHaveAttribute("aria-hidden", "true");
    rerender(<StTitle title="A" />);
    expect(container.querySelector('[data-slot="st-title-icon"]')).toBeNull();
  });
});

describe("StTitleSkeleton", () => {
  it("anuncia como status ocupado com o rótulo padrão", async () => {
    const { container } = render(<StTitleSkeleton />);
    const status = screen.getByRole("status", { name: "Carregando título..." });
    expect(status).toHaveAttribute("aria-busy", "true");
    await expectNoA11yViolations(container);
  });

  it("decorative remove status e esconde da árvore", () => {
    render(<StTitleSkeleton decorative />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(document.querySelector('[data-slot="st-title-skeleton"]')).toHaveAttribute("aria-hidden", "true");
  });

  it("static desliga o pulso e actionsCount controla os botões", () => {
    const { container } = render(<StTitleSkeleton static showActions actionsCount={3} />);
    const blocos = container.querySelectorAll('[data-slot="skeleton"]');
    blocos.forEach((b) => expect(b).toHaveClass("animate-none"));
    expect(container.querySelectorAll(".h-8.w-24")).toHaveLength(3);
  });

  it("actionsCount inválido não quebra", () => {
    const { container } = render(<StTitleSkeleton showActions actionsCount={Number.NaN} />);
    expect(container.querySelectorAll(".h-8.w-24")).toHaveLength(0);
  });
});
