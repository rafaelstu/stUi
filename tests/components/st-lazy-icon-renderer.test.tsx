import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StLazyIconRenderer } from "@/components/st-lazy-icon-renderer";

describe("StLazyIconRenderer", () => {
  it("não renderiza nada sem icon", () => {
    const { container } = render(<StLazyIconRenderer icon="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("devolve o ReactNode recebido", () => {
    render(<StLazyIconRenderer icon={<span data-testid="x" />} />);
    expect(screen.getByTestId("x")).toBeInTheDocument();
  });

  it("classes FontAwesome: decorativo por padrão, img com aria-label", () => {
    const { container, rerender } = render(<StLazyIconRenderer icon="fa-solid fa-user" />);
    expect(container.querySelector('[data-slot="st-lazy-icon"]')).toHaveAttribute("aria-hidden", "true");
    rerender(<StLazyIconRenderer icon="fa-solid fa-user" aria-label="Usuário" />);
    expect(screen.getByRole("img", { name: "Usuário" })).toBeInTheDocument();
  });

  it("URL com 'fa-' no nome vira imagem, não FontAwesome", () => {
    render(<StLazyIconRenderer icon="/icons/sofa-azul.svg" alt="Sofá" />);
    expect(screen.getByRole("img", { name: "Sofá" })).toHaveAttribute("src", "/icons/sofa-azul.svg");
  });

  it("imagem sem alt é decorativa (alt vazio)", () => {
    const { container } = render(<StLazyIconRenderer icon="https://exemplo.com.br/logo.png" size={20} />);
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("width", "20");
  });

  it("nome Lucide válido carrega o SVG sob demanda", async () => {
    const { container } = render(<StLazyIconRenderer icon="house" size={24} />);
    await waitFor(() => expect(container.querySelector("svg.lucide-house")).toBeInTheDocument());
  });
});
