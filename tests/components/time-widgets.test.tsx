import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CarrosselTempo } from "@/components/inputs/time-carousel";
import { RelogioTempo } from "@/components/inputs/time-clock";
import { Calendar } from "@/components/ui/calendar";
import { expectNoA11yViolations } from "../a11y";

describe("CarrosselTempo", () => {
  it("é um listbox navegável por teclado, pulando itens desabilitados", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <CarrosselTempo valor={10} max={23} ariaLabel="Horas" onChange={onChange} isDisabled={(v) => v === 11} />,
    );
    const lista = screen.getByRole("listbox", { name: "Horas" });
    lista.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith(12);
    await userEvent.keyboard("{End}");
    expect(onChange).toHaveBeenLastCalledWith(23);
    await expectNoA11yViolations(container);
  });
});

describe("RelogioTempo", () => {
  it("slider com teclado e sem violações de acessibilidade", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <RelogioTempo modo="minuto" valor={10} valores={Array.from({ length: 12 }, (_, i) => i * 5)} ariaLabel="Minutos" onChange={onChange} />,
    );
    screen.getByRole("slider", { name: /Minutos/ }).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});

describe("Calendar", () => {
  it("seleciona dia, respeita desabilitados e navega com setas", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <Calendar mode="single" defaultMonth={new Date(2024, 2, 1)} onSelect={onSelect} disabled={{ dayOfWeek: [0] }} />,
    );
    expect(screen.getByRole("grid")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /15 de março de 2024/i }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: /domingo, 3 de março de 2024/i })).toBeDisabled();
    await expectNoA11yViolations(container);
  });
});
