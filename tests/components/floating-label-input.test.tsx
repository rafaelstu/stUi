import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelInput } from "@/components/inputs/floating-label-input";
import { FloatingLabelInputPrefixed } from "@/components/inputs/floating-label-input-prefixed";
import { FloatingLabelTextarea } from "@/components/inputs/floating-label-text-area";
import { FloatingLabelFieldset } from "@/components/inputs/floating-label-fieldset";
import {
  FloatingLabelFileDropzone,
  fileMatchesAccept,
  formatFileSize,
} from "@/components/inputs/floating-label-file-dropzone";
import { expectNoA11yViolations } from "../a11y";

describe("FloatingLabelInput", () => {
  it("associa o rótulo ao input e digita sem value", async () => {
    const onChange = vi.fn();
    const { container } = render(<FloatingLabelInput label="Nome" uppercase={false} onChange={onChange} />);
    const input = screen.getByLabelText("Nome");
    await userEvent.type(input, "ana");
    expect(input).toHaveValue("ana");
    expect(onChange).toHaveBeenLastCalledWith({ target: { name: undefined, value: "ana" } });
    await expectNoA11yViolations(container);
  });

  it("converte para maiúsculas por padrão e aplica mode numeric", async () => {
    render(
      <>
        <FloatingLabelInput label="Cidade" />
        <FloatingLabelInput label="Número" mode="numeric" />
      </>,
    );
    await userEvent.type(screen.getByLabelText("Cidade"), "rio");
    expect(screen.getByLabelText("Cidade")).toHaveValue("RIO");
    await userEvent.type(screen.getByLabelText("Número"), "1a2b");
    expect(screen.getByLabelText("Número")).toHaveValue("12");
  });

  it("aplica máscara e reporta o valor sem máscara", async () => {
    const onChange = vi.fn();
    render(
      <FloatingLabelInput
        label="CEP"
        mode="numeric"
        mask={(v) => (v.length > 5 ? `${v.slice(0, 5)}-${v.slice(5)}` : v)}
        onChange={onChange}
      />,
    );
    await userEvent.type(screen.getByLabelText("CEP"), "123456");
    expect(screen.getByLabelText("CEP")).toHaveValue("12345-6");
    expect(onChange).toHaveBeenLastCalledWith({ target: { name: undefined, value: "123456" } });
  });

  it("é controlado por value", () => {
    const { rerender } = render(<FloatingLabelInput label="X" uppercase={false} value="a" onChange={() => {}} />);
    expect(screen.getByLabelText("X")).toHaveValue("a");
    rerender(<FloatingLabelInput label="X" uppercase={false} value="b" onChange={() => {}} />);
    expect(screen.getByLabelText("X")).toHaveValue("b");
  });

  it("erro: aria-invalid + aria-describedby; ajuda sem aria-invalid", async () => {
    const { container } = render(
      <>
        <FloatingLabelInput label="E-mail" error="Inválido" />
        <FloatingLabelInput label="Usuário" helperText="Dica" />
      </>,
    );
    const a = screen.getByLabelText("E-mail");
    expect(a).toHaveAttribute("aria-invalid", "true");
    expect(a).toHaveAccessibleDescription("Inválido");
    const b = screen.getByLabelText("Usuário");
    expect(b).not.toHaveAttribute("aria-invalid", "true");
    expect(b).toHaveAccessibleDescription("Dica");
    await expectNoA11yViolations(container);
  });

  it("required: asterisco com texto acessível e aria-required", async () => {
    const { container } = render(<FloatingLabelInput label="Nome" required />);
    expect(screen.getByRole("textbox", { name: /Nome/ })).toBeRequired();
    await expectNoA11yViolations(container);
  });

  it("ícone como botão tem nome acessível, é focável e dispara onIconClick; input recebe padding", async () => {
    const onIconClick = vi.fn();
    const { container } = render(
      <FloatingLabelInput label="Senha" icon={<svg />} iconPosition="right" onIconClick={onIconClick} iconAriaLabel="Mostrar senha" />,
    );
    expect(screen.getByLabelText("Senha")).toHaveClass("pe-10");
    await userEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(onIconClick).toHaveBeenCalledTimes(1);
    await expectNoA11yViolations(container);
  });

  it("ícone à esquerda aplica ps-10", () => {
    render(<FloatingLabelInput label="Busca" icon={<svg />} />);
    expect(screen.getByLabelText("Busca")).toHaveClass("ps-10");
  });

  it("Enter move o foco para o próximo campo (e jumpFocusOnEnter=false não)", async () => {
    // jsdom não calcula layout: o helper de foco só considera elementos "visíveis".
    const spy = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    render(
      <form>
        <FloatingLabelInput label="A" />
        <FloatingLabelInput label="B" jumpFocusOnEnter={false} />
        <FloatingLabelInput label="C" />
      </form>,
    );
    await userEvent.type(screen.getByLabelText("A"), "{Enter}");
    await vi.waitFor(() => expect(screen.getByLabelText("B")).toHaveFocus());
    await userEvent.type(screen.getByLabelText("B"), "{Enter}");
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.getByLabelText("B")).toHaveFocus();
    spy.mockRestore();
  });

  it("desabilitado não aceita digitação", async () => {
    render(<FloatingLabelInput label="D" disabled />);
    await userEvent.type(screen.getByLabelText("D"), "x");
    expect(screen.getByLabelText("D")).toHaveValue("");
  });
});

describe("FloatingLabelInputPrefixed", () => {
  const opts = [{ value: "+55", label: "+55" }, { value: "+1", label: "+1" }];

  it("renderiza input e seletor de prefixo sem violações", async () => {
    const { container } = render(
      <FloatingLabelInputPrefixed label="Telefone" prefixOptions={opts} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />,
    );
    expect(screen.getByLabelText("Telefone")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Código do país" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("troca o prefixo e chama onPrefixChange", async () => {
    const onPrefixChange = vi.fn();
    render(
      <FloatingLabelInputPrefixed label="Telefone" prefixOptions={opts} prefixDefaultValue="+55" onPrefixChange={onPrefixChange} prefixAriaLabel="Código do país" />,
    );
    await userEvent.click(screen.getByRole("combobox", { name: "Código do país" }));
    await userEvent.click(await screen.findByRole("option", { name: "+1" }));
    expect(onPrefixChange).toHaveBeenCalledWith("+1");
  });

  it("mostra erro ligado ao input", () => {
    render(<FloatingLabelInputPrefixed label="Cel" error="Inválido" prefixOptions={opts} prefixAriaLabel="DDI" />);
    expect(screen.getByLabelText("Cel")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Cel")).toHaveAccessibleDescription("Inválido");
  });
});

describe("FloatingLabelTextarea", () => {
  it("digita sem value (não controlado)", async () => {
    const { container } = render(<FloatingLabelTextarea label="Obs" />);
    const ta = screen.getByLabelText("Obs");
    await userEvent.type(ta, "olá");
    expect(ta).toHaveValue("olá");
    await expectNoA11yViolations(container);
  });

  it("controlado + uppercase", async () => {
    function C() {
      const [v, setV] = useState("");
      return <FloatingLabelTextarea label="T" uppercase value={v} onChange={(e) => setV(e.target.value)} />;
    }
    render(<C />);
    await userEvent.type(screen.getByLabelText("T"), "abc");
    expect(screen.getByLabelText("T")).toHaveValue("ABC");
  });

  it("erro e ajuda via aria-describedby", () => {
    render(<FloatingLabelTextarea label="J" error="Obrigatório" />);
    expect(screen.getByLabelText("J")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("J")).toHaveAccessibleDescription("Obrigatório");
  });
});

describe("FloatingLabelFieldset", () => {
  it("agrupa com legenda e descrição, sem violações", async () => {
    const { container } = render(
      <FloatingLabelFieldset label="Endereço" required helperText="Preencha tudo">
        <FloatingLabelInput label="Rua" />
      </FloatingLabelFieldset>,
    );
    const group = screen.getByRole("group", { name: /Endereço/ });
    expect(group).toHaveAccessibleDescription("Preencha tudo");
    await expectNoA11yViolations(container);
  });

  it("erro marca data-invalid", () => {
    render(<FloatingLabelFieldset label="G" error="Falta algo" />);
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("data-invalid", "true");
    expect(group).toHaveAccessibleDescription("Falta algo");
  });
});

describe("FloatingLabelFileDropzone", () => {
  const pdf = new File(["abc"], "doc.pdf", { type: "application/pdf" });

  it("o id fica no input file e o rótulo o nomeia", async () => {
    const { container } = render(<FloatingLabelFileDropzone id="dz" label="Documento" value={null} onChange={() => {}} />);
    const input = screen.getByLabelText("Documento");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("id", "dz");
    await expectNoA11yViolations(container);
  });

  it("seleciona arquivo via input e anuncia", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelFileDropzone id="dz" label="Doc" value={null} onChange={onChange} />);
    await userEvent.upload(screen.getByLabelText("Doc"), pdf);
    expect(onChange).toHaveBeenCalledWith(pdf);
    expect(screen.getByText(/Arquivo selecionado: doc\.pdf/)).toBeInTheDocument();
  });

  it("recusa tipo e tamanho e chama onReject", async () => {
    const onChange = vi.fn();
    const onReject = vi.fn();
    render(<FloatingLabelFileDropzone id="dz" label="Doc" value={null} onChange={onChange} accept="image/*" maxSize={1} onReject={onReject} />);
    const input = screen.getByLabelText("Doc");
    await userEvent.upload(input, pdf, { applyAccept: false });
    expect(onChange).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ reason: "type" }));
    expect(input).toHaveAccessibleDescription(/tipo não permitido/);
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("recusa por tamanho", async () => {
    const onReject = vi.fn();
    render(<FloatingLabelFileDropzone id="dz" label="Doc" value={null} onChange={() => {}} maxSize={1} onReject={onReject} />);
    await userEvent.upload(screen.getByLabelText("Doc"), pdf);
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ reason: "size" }));
  });

  it("aceita drop e remove com o botão", async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<FloatingLabelFileDropzone id="dz" label="Doc" value={null} onChange={onChange} />);
    const { fireEvent } = await import("@testing-library/react");
    fireEvent.drop(container.querySelector("[data-slot='floating-field']") ?? container.firstElementChild!.firstElementChild!, { dataTransfer: { files: [pdf] } });
    expect(onChange).toHaveBeenCalledWith(pdf);
    rerender(<FloatingLabelFileDropzone id="dz" label="Doc" value={pdf} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Remover arquivo doc.pdf" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("clearable=false esconde o botão; desabilitado desativa o input", () => {
    render(<FloatingLabelFileDropzone id="dz" label="Doc" value={pdf} clearable={false} disabled onChange={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByLabelText("Doc")).toBeDisabled();
  });

  it("utilitários puros", () => {
    expect(formatFileSize(1536)).toBe("1,5 KB");
    expect(fileMatchesAccept(pdf, ".pdf")).toBe(true);
    expect(fileMatchesAccept(pdf, "image/*")).toBe(false);
    expect(fileMatchesAccept(pdf, "application/pdf,image/*")).toBe(true);
  });
});
