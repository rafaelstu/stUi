import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StLoaderBoxes } from "@/components/loaders/loader-boxes";
import { StLoaderSquares } from "@/components/loaders/loader-squares";
import { expectNoA11yViolations } from "../a11y";

describe.each([
  ["StLoaderBoxes", StLoaderBoxes],
  ["StLoaderSquares", StLoaderSquares],
])("%s", (_nome, Loader) => {
  it("é um status com rótulo padrão e texto para leitores de tela", async () => {
    const { container } = render(<Loader />);
    expect(screen.getByRole("status", { name: "Carregando..." })).toBeInTheDocument();
    expect(screen.getByText("Carregando...")).toHaveClass("sr-only");
    expect(container.querySelector("[aria-busy]")).toBeNull();
    await expectNoA11yViolations(container);
  });

  it("aceita rótulo customizado", () => {
    render(<Loader label="Importando clientes..." />);
    expect(screen.getByRole("status", { name: "Importando clientes..." })).toBeInTheDocument();
  });

  it("decorative ou label vazio escondem da árvore de acessibilidade", () => {
    const { rerender, container } = render(<Loader decorative />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    rerender(<Loader label={null} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(<Loader label="" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("variantes", () => {
  it("StLoaderBoxes expõe size e 8 caixas", () => {
    const { container } = render(<StLoaderBoxes size="sm" />);
    expect(container.firstElementChild).toHaveAttribute("data-size", "sm");
    expect(container.querySelectorAll("[data-box]")).toHaveLength(8);
  });

  it("StLoaderSquares expõe variant/size e 5 quadrados", () => {
    const { container } = render(<StLoaderSquares variant="square-snake" size="sm" />);
    expect(container.firstElementChild).toHaveAttribute("data-variant", "square-snake");
    expect(container.firstElementChild).toHaveAttribute("data-size", "sm");
    expect(container.querySelectorAll(".st-loader-square")).toHaveLength(5);
  });
});
