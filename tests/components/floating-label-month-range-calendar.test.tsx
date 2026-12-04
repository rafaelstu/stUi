import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FloatingLabelMonthRangeCalendar } from "@/components/inputs/floating-label-month-range-calendar";
import { MonthYearPicker } from "@/components/inputs/month-year-picker";
import { expectNoA11yViolations } from "../a11y";

describe("FloatingLabelMonthRangeCalendar", () => {
  it("sem violações de acessibilidade", async () => {
    const { container } = render(
      <FloatingLabelMonthRangeCalendar label="Competência" value={["2024-01-01", "2024-03-01"]} />,
    );
    await expectNoA11yViolations(container);
  });

  it("marca erro externo", () => {
    render(<FloatingLabelMonthRangeCalendar label="Competência" error="Inválido" />);
    expect(screen.getByLabelText("Competência")).toHaveAttribute("aria-invalid", "true");
  });

  it("abre o popover e mostra a grade de meses", async () => {
    render(<FloatingLabelMonthRangeCalendar label="Competência" />);
    await userEvent.click(screen.getByLabelText("Competência"));
    expect((await screen.findAllByRole("button", { name: /janeiro/i })).length).toBeGreaterThan(0);
  });
});

describe("MonthYearPicker", () => {
  it("navega pela grade com setas e Enter escolhe o mês focado", async () => {
    const onPick = vi.fn();
    render(<MonthYearPicker initial={new Date(2024, 0, 1)} onPick={onPick} onCancel={() => {}} />);
    expect(screen.getByRole("grid")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onPick).toHaveBeenCalledTimes(1);
    const d: Date = onPick.mock.calls[0][0];
    expect([d.getFullYear(), d.getMonth()]).toEqual([2024, 1]);
  });

  it("sem violações de acessibilidade", async () => {
    const { container } = render(
      <MonthYearPicker initial={new Date(2024, 5, 1)} onPick={() => {}} onCancel={() => {}} />,
    );
    await expectNoA11yViolations(container);
  });
});
