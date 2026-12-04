import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelTimePicker } from "@/components/inputs/floating-label-time";
import { FloatingLabelDateTimePicker } from "@/components/inputs/floating-label-datetime";
import { FloatingLabelQuadrimestre } from "@/components/inputs/floating-label-quadrimestre";
import { expectNoA11yViolations } from "../a11y";

describe("FloatingLabelTimePicker", () => {
  it("sem violações de acessibilidade", async () => {
    const { container } = render(<FloatingLabelTimePicker label="Horário" value="09:30" />);
    await expectNoA11yViolations(container);
  });

  it("emite o horário digitado", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelTimePicker label="Horário" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Horário"), "1430");
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith("14:30");
  });

  it("funciona sem value (não controlado) e marca erro", async () => {
    render(<FloatingLabelTimePicker label="Horário" error="Obrigatório" />);
    const input = screen.getByLabelText("Horário");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(input, "0800");
    await userEvent.tab();
    expect(input).toHaveValue("08:00");
  });
});

describe("FloatingLabelDateTimePicker", () => {
  it("sem violações de acessibilidade", async () => {
    const { container } = render(
      <FloatingLabelDateTimePicker label="Agendamento" value="15/03/2024 10:00" />,
    );
    await expectNoA11yViolations(container);
  });

  it("abre o popover com o botão e mostra o calendário", async () => {
    render(<FloatingLabelDateTimePicker label="Agendamento" value="15/03/2024 10:00" />);
    await userEvent.click(screen.getByLabelText("Agendamento"));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });
});

describe("FloatingLabelQuadrimestre", () => {
  it("sem violações de acessibilidade", async () => {
    const { container } = render(<FloatingLabelQuadrimestre label="Quadrimestre" />);
    await expectNoA11yViolations(container);
  });

  it("marca erro externo", () => {
    render(<FloatingLabelQuadrimestre label="Quadrimestre" error="Escolha um" />);
    expect(screen.getByLabelText("Quadrimestre")).toHaveAttribute("aria-invalid", "true");
  });

  it("só liga aria-describedby ao erro quando há mensagem", () => {
    const { rerender } = render(<FloatingLabelQuadrimestre label="Quadrimestre" aria-invalid />);
    expect(screen.getByLabelText("Quadrimestre")).not.toHaveAttribute("aria-describedby");
    rerender(<FloatingLabelQuadrimestre label="Quadrimestre" error="Escolha um" />);
    expect(screen.getByLabelText("Quadrimestre").getAttribute("aria-describedby")).toMatch(/-erro$/);
  });
});
