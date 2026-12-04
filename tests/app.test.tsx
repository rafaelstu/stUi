import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("echarts-for-react", () => ({
  default: () => <div data-testid="echarts" />,
}));

const { default: App } = await import("@/App");

const nav = () => screen.getByRole("navigation", { name: "Demos" });
const searchbox = () => screen.getByRole("searchbox", { name: /buscar no menu/i });

describe("App de demos (shell com StSidebar)", () => {
  beforeEach(() => {
    window.location.hash = "";
    localStorage.clear();
  });

  it("usa a StSidebar como navegação, com as demos agrupadas", () => {
    render(<App />);
    expect(within(nav()).getByRole("link", { name: "Button" })).toHaveAttribute("href", "#/button");
    expect(within(nav()).getByRole("link", { name: "Início" })).toHaveAttribute("aria-current", "page");
  });

  it("Ctrl+K foca a busca do menu", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard("{Control>}k{/Control}");
    expect(searchbox()).toHaveFocus();
  });

  it("a busca do menu ignora acentos e casa pelas palavras-chave", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(searchbox(), "botao");
    await waitFor(() => expect(within(nav()).getByRole("link", { name: "Button" })).toBeInTheDocument(), { timeout: 4000 });
  });

  it("mostra estado vazio quando nada casa", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(searchbox(), "xyzxyzxyz");
    expect(await screen.findAllByText(/Nenhum item encontrado/)).not.toHaveLength(0);
  });

  it("a busca também filtra os cards da página inicial", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(searchbox(), "xyzxyzxyz");
    expect(await screen.findByText(/0 resultado\(s\) para/)).toBeInTheDocument();
  });

  it("abre a demo pela rota de hash e marca o link atual", () => {
    window.location.hash = "#/button";
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Button" })).toBeInTheDocument();
    expect(within(nav()).getByRole("link", { name: "Button" })).toHaveAttribute("aria-current", "page");
  });

  it("tolera hash malformado sem quebrar", () => {
    window.location.hash = "#/%E0";
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: /stUi/i })).toBeInTheDocument();
  });

  it("alterna o tema escuro", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /tema escuro/i }));
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("stui-theme")).toBe("dark");
  });
});
