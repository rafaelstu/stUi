import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelDateRangeCalendar } from "@/components/inputs/floating-label-date-range-calendar";
import { expectNoA11yViolations } from "../a11y";

describe("FloatingLabelDateRangeCalendar", () => {
  it("sem violações de acessibilidade (fechado)", async () => {
    const { container } = render(
      <FloatingLabelDateRangeCalendar
        label="Período"
        value={{ startDate: "2024-03-01", endDate: "2024-03-10" }}
      />,
    );
    await expectNoA11yViolations(container);
  });

  it("não usa aria-expanded inválido no input", () => {
    render(<FloatingLabelDateRangeCalendar label="Período" />);
    expect(screen.getByLabelText("Período")).not.toHaveAttribute("aria-expanded");
  });

  it("confirma intervalo só em Aplicar", async () => {
    const onChange = vi.fn();
    render(
      <FloatingLabelDateRangeCalendar
        label="Período"
        value={{ startDate: "2024-03-20", endDate: "2024-03-21" }}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByLabelText("Período"));
    await userEvent.click(await screen.findByRole("button", { name: /10 de março de 2024/i }));
    await userEvent.click(screen.getByRole("button", { name: /15 de março de 2024/i }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual({ startDate: "2024-03-10", endDate: "2024-03-15" });
  });

  it("Cancelar não emite e Escape fecha", async () => {
    const onChange = vi.fn();
    render(<FloatingLabelDateRangeCalendar label="Período" onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Período"));
    await screen.findByRole("button", { name: "Cancelar" });
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Cancelar" })).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("marca erro externo", () => {
    render(<FloatingLabelDateRangeCalendar label="Período" error="Informe o período" />);
    expect(screen.getByLabelText("Período")).toHaveAttribute("aria-invalid", "true");
  });
});
