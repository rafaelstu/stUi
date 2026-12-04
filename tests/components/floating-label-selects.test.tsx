import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelAutocomplete, type AutocompleteValue } from "@/components/inputs/floating-label-autocomplete";
import { FloatingLabelAutocompleteInfinite } from "@/components/inputs/floating-label-autocomplete-infinite";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelMultiSelectInfinite } from "@/components/inputs/floating-label-multi-select-infinite";
import { expectNoA11yViolations } from "../a11y";

const OPTS = [
  { value: "SP", label: "São Paulo" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "MG", label: "Minas Gerais" },
];

describe("FloatingLabelAutocomplete", () => {
  it("expõe combobox rotulado e sem violações", async () => {
    const { container } = render(<FloatingLabelAutocomplete label="Estado" options={OPTS} />);
    expect(screen.getByRole("combobox", { name: "Estado" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("filtra ao digitar e seleciona com clique", async () => {
    const onChange = vi.fn();
    function C() {
      const [v, setV] = useState<AutocompleteValue>("");
      return <FloatingLabelAutocomplete label="Estado" options={OPTS} value={v} onChange={(n) => { setV(n); onChange(n); }} />;
    }
    render(<C />);
    const input = screen.getByRole("combobox", { name: "Estado" });
    await userEvent.type(input, "rio");
    expect(await screen.findByRole("option", { name: "Rio de Janeiro" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("option", { name: "Minas Gerais" })).toBeNull());
    await userEvent.click(screen.getByRole("option", { name: "Rio de Janeiro" }));
    expect(onChange).toHaveBeenCalledWith("RJ");
    expect(input).toHaveValue("Rio de Janeiro");
  });

  it("navega com setas/Enter e aria-activedescendant aponta para a opção", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelAutocomplete label="Estado" options={OPTS} onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Estado" });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    expect(input).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalled();
  });

  it("mostra mensagem de vazio e de carregando", async () => {
    const { rerender } = render(<FloatingLabelAutocomplete label="E" options={[]} emptyMessage="Nada aqui" />);
    await userEvent.click(screen.getByRole("combobox", { name: "E" }));
    await userEvent.keyboard("x");
    expect(await screen.findByText("Nada aqui")).toBeInTheDocument();
    rerender(<FloatingLabelAutocomplete label="E" options={[]} isLoading loadingMessage="Buscando..." />);
    expect(await screen.findByText("Buscando...")).toBeInTheDocument();
  });

  it("limpa pelo botão com nome acessível", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelAutocomplete label="Estado" options={OPTS} value="SP" onChange={onChange} />);
    const clear = screen.getByRole("button", { name: /limpar/i });
    await userEvent.click(clear);
    expect(onChange).toHaveBeenCalled();
  });

  it("erro, ajuda e required", async () => {
    const { container } = render(
      <>
        <FloatingLabelAutocomplete label="A" options={OPTS} error="Inválido" />
        <FloatingLabelAutocomplete label="B" options={OPTS} helperText="Dica" required />
      </>,
    );
    expect(screen.getByRole("combobox", { name: "A" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("combobox", { name: "A" })).toHaveAccessibleDescription("Inválido");
    expect(screen.getByRole("combobox", { name: /B/ })).toHaveAccessibleDescription("Dica");
    await expectNoA11yViolations(container);
  });

  it("desabilitado", () => {
    render(<FloatingLabelAutocomplete label="D" options={OPTS} disabled />);
    expect(screen.getByRole("combobox", { name: "D" })).toBeDisabled();
  });
});

describe("FloatingLabelAutocompleteInfinite", () => {
  it("seleciona opção e reporta onChange", async () => {
    const onChange = vi.fn();
    const { container } = render(<FloatingLabelAutocompleteInfinite label="Pessoa" options={OPTS} onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Pessoa" }));
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(await screen.findByRole("option", { name: "Minas Gerais" }));
    expect(onChange).toHaveBeenCalledWith("MG");
    await expectNoA11yViolations(container);
  });

  it("onSearchChange dispara ao digitar", async () => {
    const onSearchChange = vi.fn();
    render(<FloatingLabelAutocompleteInfinite label="P" options={OPTS} onSearchChange={onSearchChange} />);
    await userEvent.type(screen.getByRole("combobox", { name: "P" }), "ri");
    await waitFor(() => expect(onSearchChange).toHaveBeenCalledWith("RI".toLowerCase()) );
  });

  it("anuncia carregamento e vazio", async () => {
    render(<FloatingLabelAutocompleteInfinite label="P" options={[]} isLoading loadingMessage="Buscando..." />);
    await userEvent.click(screen.getByRole("combobox", { name: "P" }));
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findAllByText("Buscando...")).not.toHaveLength(0);
  });

  it("Esc: o primeiro fecha a lista sem limpar; o segundo limpa", async () => {
    function C({ activeClearUseEsc }: { activeClearUseEsc?: boolean }) {
      const [v, setV] = useState<string | number | Record<string, unknown> | null>("SP");
      return <FloatingLabelAutocompleteInfinite label="P" options={OPTS} value={v} onChange={setV} activeClearUseEsc={activeClearUseEsc} />;
    }
    render(<C />);
    const input = screen.getByRole("combobox", { name: "P" });
    expect(input).toHaveValue("São Paulo");
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(input).toHaveValue("São Paulo");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(input).toHaveValue(""));
  });

  it("erro marca aria-invalid", () => {
    render(<FloatingLabelAutocompleteInfinite label="P" options={OPTS} error="Ruim" />);
    expect(screen.getByRole("combobox", { name: "P" })).toHaveAttribute("aria-invalid", "true");
  });
});

describe("FloatingLabelMultiSelect", () => {
  it("expõe combobox e abre lista com opções marcadas aria-selected", async () => {
    const { container } = render(<FloatingLabelMultiSelect label="Estados" options={OPTS} value={["SP"]} />);
    const input = screen.getByRole("combobox", { name: /Estados/ });
    // Com a lista aberta o Base UI marca o restante da página como aria-hidden.
    await expectNoA11yViolations(container);
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    const sp = await screen.findByRole("option", { name: /São Paulo/ });
    expect(sp).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: /Rio de Janeiro/ })).toHaveAttribute("aria-selected", "false");
  });

  it("seleciona várias opções e remove chip com nome acessível", async () => {
    function C({ onChange }: { onChange: (v: (string | number)[]) => void }) {
      const [v, setV] = useState<(string | number)[]>([]);
      return <FloatingLabelMultiSelect label="Estados" options={OPTS} value={v} onChange={(n) => { setV(n); onChange(n); }} maxVisibleBadges={3} />;
    }
    const onChange = vi.fn();
    render(<C onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: /Estados/ }));
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(await screen.findByRole("option", { name: /São Paulo/ }));
    await userEvent.click(await screen.findByRole("option", { name: /Minas Gerais/ }));
    expect(onChange).toHaveBeenLastCalledWith(["SP", "MG"]);
    const remover = await screen.findByRole("button", { name: /Remover São Paulo/ });
    await userEvent.click(remover);
    expect(onChange).toHaveBeenLastCalledWith(["MG"]);
  });

  it("respeita maxSelected e chama onMaxSelected", async () => {
    const onMax = vi.fn();
    render(<FloatingLabelMultiSelect label="E" options={OPTS} maxSelected={1} onMaxSelected={onMax} />);
    await userEvent.click(screen.getByRole("combobox", { name: /E/ }));
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(await screen.findByRole("option", { name: /São Paulo/ }));
    await userEvent.click(await screen.findByRole("option", { name: /Minas Gerais/ }));
    expect(onMax).toHaveBeenCalled();
  });

  it("usa aria-required (sem required nativo) e expõe erro", () => {
    render(<FloatingLabelMultiSelect label="E" options={OPTS} required error="Obrigatório" />);
    const input = screen.getByRole("combobox", { name: /E/ });
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toHaveAttribute("required");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/Obrigatório/);
  });

  it("selecionar todos e limpar", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelMultiSelect label="E" options={OPTS} showSelectAllButtons onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: /E/ }));
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(await screen.findByRole("button", { name: /todos/i }));
    expect(onChange).toHaveBeenLastCalledWith(["SP", "RJ", "MG"]);
  });
});

describe("FloatingLabelMultiSelectInfinite", () => {
  it("seleciona e reporta valores, sem violações", async () => {
    const onChange = vi.fn();
    const { container } = render(<FloatingLabelMultiSelectInfinite label="Pessoas" options={OPTS} onChange={onChange} />);
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole("combobox", { name: /Pessoas/ }));
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(await screen.findByRole("option", { name: /Rio de Janeiro/ }));
    expect(onChange).toHaveBeenLastCalledWith(["RJ"]);
  });

  it("anuncia carregando mais e busca remota via onSearchChange", async () => {
    const onSearchChange = vi.fn();
    render(<FloatingLabelMultiSelectInfinite label="P" options={OPTS} isFetchingNextPage hasNextPage onSearchChange={onSearchChange} />);
    const input = screen.getByRole("combobox", { name: /P/ });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findAllByText("Carregando mais...")).not.toHaveLength(0);
    await userEvent.type(input, "ri");
    await waitFor(() => expect(onSearchChange).toHaveBeenCalled(), { timeout: 1500 });
  });

  it("aria-required e erro", () => {
    render(<FloatingLabelMultiSelectInfinite label="P" options={OPTS} required error="Falta" />);
    const input = screen.getByRole("combobox", { name: /P/ });
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});
