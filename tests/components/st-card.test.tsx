import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StCard } from "@/components/st-card";
import { expectNoA11yViolations } from "../a11y";

describe("StCard", () => {
  it("renderiza header, conteúdo e rodapé", async () => {
    const { container } = render(<StCard header="Receita" content="R$ 10,00" footer="Hoje" />);
    expect(screen.getByText("Receita")).toBeInTheDocument();
    expect(screen.getByText("R$ 10,00")).toBeInTheDocument();
    expect(screen.getByText("Hoje")).toHaveAttribute("title", "Hoje");
    await expectNoA11yViolations(container);
  });

  it("sem onClick não é botão nem focável", () => {
    render(<StCard content="x" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("clicável: role=button, Enter e Espaço ativam", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(<StCard ariaLabel="Abrir receita" content="x" onClick={onClick} />);
    const card = screen.getByRole("button", { name: "Abrir receita" });
    await user.tab();
    expect(card).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
    await user.click(card);
    expect(onClick).toHaveBeenCalledTimes(3);
    await expectNoA11yViolations(container);
  });

  it("desabilitado não dispara e sai da ordem de Tab", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<StCard ariaLabel="Indisponível" content="x" onClick={onClick} disabled />);
    const card = screen.getByRole("button", { name: "Indisponível" });
    expect(card).toHaveAttribute("aria-disabled", "true");
    expect(card).toHaveAttribute("tabindex", "-1");
    await user.click(card);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading mostra o spinner, esconde o conteúdo e marca aria-busy", () => {
    render(<StCard loading content="conteúdo" ariaLabel="Vendas" />);
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryByText("conteúdo")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Vendas" })).toHaveAttribute("aria-busy", "true");
  });

  it("ícone por URL de imagem usa iconAlt; ícone de fonte é aria-hidden", () => {
    const { container, rerender } = render(<StCard header="A" icon="/icons/user.svg" iconAlt="Usuário" />);
    expect(screen.getByRole("img", { name: "Usuário" })).toHaveAttribute("src", "/icons/user.svg");
    rerender(<StCard header="A" icon="fa-solid fa-user" />);
    expect(container.querySelector("i")).toHaveAttribute("aria-hidden", "true");
  });

  it("edgeIcon renderiza o ícone fora do corpo", () => {
    render(<StCard edgeIcon header="A" icon={<svg data-testid="ic" />} />);
    expect(screen.getByTestId("ic")).toBeInTheDocument();
  });
});
