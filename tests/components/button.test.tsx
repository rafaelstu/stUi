import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { expectNoA11yViolations } from "../a11y";

describe("Button", () => {
  it("renderiza com o papel de botão e dispara onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Salvar</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("não dispara onClick quando desabilitado", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Salvar
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("aplica as classes da variante e repassa className", () => {
    render(
      <Button variant="destructive" className="extra">
        Excluir
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Excluir" });
    expect(button).toHaveClass("text-destructive", "extra");
    expect(button).toHaveAttribute("data-slot", "button");
  });

  it("encaminha a ref para o elemento <button>", () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<Button ref={ref}>Ok</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("não tem violações de acessibilidade (inclusive só-ícone com aria-label)", async () => {
    const { container } = render(
      <>
        <Button>Texto</Button>
        <Button size="icon" aria-label="Excluir">
          <svg aria-hidden />
        </Button>
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
