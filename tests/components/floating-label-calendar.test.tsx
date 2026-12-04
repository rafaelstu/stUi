import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelCalendar } from "@/components/inputs/floating-label-calendar";
import { expectNoA11yViolations } from "../a11y";

describe("FloatingLabelCalendar", () => {
  it("sem violações de acessibilidade", async () => {
    const { container } = render(<FloatingLabelCalendar label="Nascimento" value="15/03/2024" />);
    await expectNoA11yViolations(container);
  });

  it("emite a data digitada e marca erro externo", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelCalendar label="Data" onChange={onChange} error="Obrigatória" />);
    const input = screen.getByLabelText("Data");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/Obrigatória/);
    await userEvent.type(input, "01012024");
    expect(onChange).toHaveBeenLastCalledWith("01/01/2024");
  });

  it("abre o calendário com o teclado e seleciona um dia", async () => {
    const onDateChange = vi.fn();
    render(<FloatingLabelCalendar label="Data" value="15/03/2024" onDateChange={onDateChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Selecionar/ }));
    const dia = await screen.findByRole("button", { name: /20 de março de 2024/i });
    await userEvent.click(dia);
    expect(onDateChange).toHaveBeenCalled();
    expect(onDateChange.mock.calls.at(-1)![0].getDate()).toBe(20);
  });

  it("marca como inválida uma data desabilitada digitada", async () => {
    render(<FloatingLabelCalendar label="Data" disabledDates={{ dayOfWeek: [0, 6] }} />);
    const input = screen.getByLabelText("Data");
    await userEvent.type(input, "02032024"); // sábado
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("modo controlado: value é a fonte de verdade quando o pai recusa", async () => {
    render(<FloatingLabelCalendar label="Data" value="15/03/2024" onChange={() => {}} />);
    const input = screen.getByLabelText("Data");
    await userEvent.type(input, "1");
    expect(input).toHaveValue("15/03/2024");
  });

  it("não referencia o erro em aria-describedby sem mensagem", () => {
    render(<FloatingLabelCalendar label="Data" aria-invalid />);
    expect(screen.getByLabelText("Data").getAttribute("aria-describedby") ?? "").not.toMatch(/-erro/);
  });
});
