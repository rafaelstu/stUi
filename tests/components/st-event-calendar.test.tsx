import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  StEventCalendar,
  type StEventCalendarItem,
  type StEventCalendarLegend,
} from "@/components/st-event-calendar";
import { toDayKey } from "@/utils/eventCalendarMonth";
import { expectNoA11yViolations } from "../a11y";

// Março de 2025: o dia 1 é um sábado; os dias 3, 10, 17, 24 e 31 são segundas.
const legends: StEventCalendarLegend[] = [
  { id: "reuniao", label: "Reuniões", color: "blue" },
  { id: "entrega", label: "Entregas", color: "green" },
];

const items: StEventCalendarItem[] = [
  { id: 1, date: "2025-03-10", title: "Planejamento", legendId: "reuniao" },
  { id: 2, date: "2025-03-10", title: "Entrega do lote", legendId: "entrega" },
  { id: 3, date: "2025-03-04", endDate: "2025-03-06", title: "Feira do varejo" },
  { id: 4, date: "2025-03-20", title: "Evento A" },
  { id: 5, date: "2025-03-20", title: "Evento B" },
  { id: 6, date: "2025-03-20", title: "Evento C" },
];

const dayButton = (container: HTMLElement, key: string) =>
  container.querySelector<HTMLButtonElement>(
    `[data-day="${key}"] [data-slot="event-calendar-day-button"]`,
  )!;

describe("StEventCalendar", () => {
  it("monta a grade com linhas, cabeçalhos de coluna e células", () => {
    render(<StEventCalendar items={items} defaultMonth="2025-03" />);
    const grid = screen.getByRole("grid", { name: "Março de 2025" });
    const rows = within(grid).getAllByRole("row");
    // Cabeçalho + 6 semanas (5 células vazias antes do dia 1).
    expect(rows).toHaveLength(7);
    const headers = within(grid).getAllByRole("columnheader");
    expect(headers).toHaveLength(7);
    expect(headers[0]).toHaveAccessibleName("segunda-feira");
    expect(headers[6]).toHaveAccessibleName("domingo");
    expect(within(grid).getAllByRole("gridcell")).toHaveLength(42);
  });

  it("começa a semana no domingo com weekStartsOn={0}", () => {
    render(<StEventCalendar items={[]} defaultMonth="2025-03" weekStartsOn={0} />);
    expect(screen.getAllByRole("columnheader")[0]).toHaveAccessibleName("domingo");
  });

  it("dá nome com data e quantidade de eventos aos dias", () => {
    const { container } = render(
      <StEventCalendar items={items} legends={legends} defaultMonth="2025-03" />,
    );
    const button = dayButton(container, "2025-03-10");
    expect(button).toHaveAccessibleName("segunda-feira, 10 de março de 2025, 2 eventos");
    expect(button).toHaveAccessibleDescription(
      "Planejamento (Reuniões); Entrega do lote (Entregas)",
    );
    expect(dayButton(container, "2025-03-11")).toHaveAccessibleName(
      "terça-feira, 11 de março de 2025, nenhum evento",
    );
  });

  it("marca o dia atual com aria-current=date", () => {
    const { container } = render(<StEventCalendar items={[]} />);
    const today = dayButton(container, toDayKey(new Date()));
    expect(today).toHaveAttribute("aria-current", "date");
    expect(today.getAttribute("aria-label")).toContain("(hoje)");
    expect(container.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
  });

  it("eventos clicáveis têm nome com título e data e descrição com a legenda", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(
      <StEventCalendar
        items={items}
        legends={legends}
        defaultMonth="2025-03"
        defaultSelectedDate="2025-03-10"
        onItemClick={onItemClick}
      />,
    );
    const chip = screen.getByRole("button", {
      name: "Planejamento, segunda-feira, 10 de março de 2025",
    });
    expect(chip).toHaveAccessibleDescription("Reuniões");
    await user.click(chip);
    expect(onItemClick).toHaveBeenCalledTimes(1);
    expect(onItemClick.mock.calls[0][0]).toMatchObject({ id: 1 });
    expect(onItemClick.mock.calls[0][1]).toMatchObject({ key: "2025-03-10" });
  });

  it("eventos de vários dias aparecem em cada dia, com o intervalo no nome", () => {
    render(
      <StEventCalendar items={items} defaultMonth="2025-03" onItemClick={vi.fn()} />,
    );
    const chips = screen.getAllByRole("button", {
      name: "Feira do varejo, de 4 de março a 6 de março de 2025",
    });
    expect(chips).toHaveLength(3);
    chips.forEach((chip) => expect(chip).toHaveAttribute("data-multi-day"));
  });

  it("só o dia ativo (e os eventos dele) fica na ordem do Tab", () => {
    const { container } = render(
      <StEventCalendar
        items={items}
        defaultMonth="2025-03"
        defaultSelectedDate="2025-03-10"
        onItemClick={vi.fn()}
      />,
    );
    const focusableDays = container.querySelectorAll(
      '[data-slot="event-calendar-day-button"][tabindex="0"]',
    );
    expect(focusableDays).toHaveLength(1);
    expect(focusableDays[0].closest("[data-day]")).toHaveAttribute("data-day", "2025-03-10");
    const otherDayChip = screen.getAllByRole("button", { name: /^Feira do varejo/ })[0];
    expect(otherDayChip).toHaveAttribute("tabindex", "-1");
    expect(
      screen.getByRole("button", { name: /^Planejamento/ }),
    ).not.toHaveAttribute("tabindex");
  });

  it("navega entre os dias com as setas, Home e End", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <StEventCalendar items={items} defaultMonth="2025-03" defaultSelectedDate="2025-03-10" />,
    );
    dayButton(container, "2025-03-10").focus();

    await user.keyboard("{ArrowRight}");
    expect(dayButton(container, "2025-03-11")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(dayButton(container, "2025-03-18")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(dayButton(container, "2025-03-17")).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(dayButton(container, "2025-03-10")).toHaveFocus();
    await user.keyboard("{End}");
    expect(dayButton(container, "2025-03-16")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(dayButton(container, "2025-03-10")).toHaveFocus();
    expect(dayButton(container, "2025-03-10")).toHaveAttribute("tabindex", "0");
    expect(dayButton(container, "2025-03-11")).toHaveAttribute("tabindex", "-1");
  });

  it("muda de mês pelo teclado ao sair do mês e com Page Up/Page Down", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { container } = render(
      <StEventCalendar
        items={items}
        defaultMonth="2025-03"
        defaultSelectedDate="2025-03-31"
        onMonthChange={onMonthChange}
      />,
    );
    dayButton(container, "2025-03-31").focus();

    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(dayButton(container, "2025-04-01")).toHaveFocus());
    expect(screen.getByRole("grid", { name: "Abril de 2025" })).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenLastCalledWith(
      new Date(2025, 3, 1),
      expect.objectContaining({ source: "next" }),
    );

    await user.keyboard("{PageUp}");
    await waitFor(() => expect(dayButton(container, "2025-03-01")).toHaveFocus());
    expect(onMonthChange).toHaveBeenLastCalledWith(
      new Date(2025, 2, 1),
      expect.objectContaining({ source: "prev" }),
    );
  });

  it("não sai dos limites de minDate/maxDate pelo teclado", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { container } = render(
      <StEventCalendar
        items={[]}
        defaultMonth="2025-03"
        defaultSelectedDate="2025-03-01"
        minDate="2025-03-01"
        maxDate="2025-03-31"
        onMonthChange={onMonthChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Próximo mês" })).toBeDisabled();
    dayButton(container, "2025-03-01").focus();
    await user.keyboard("{ArrowLeft}");
    expect(dayButton(container, "2025-03-01")).toHaveFocus();
    expect(onMonthChange).not.toHaveBeenCalled();
  });

  it("botões de mês anterior/próximo têm nome e o mês novo é anunciado", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { container } = render(
      <StEventCalendar items={items} defaultMonth="2025-03" onMonthChange={onMonthChange} />,
    );
    const live = container.querySelector('[aria-live="polite"]')!;
    expect(live).toHaveTextContent("Março de 2025");

    await user.click(screen.getByRole("button", { name: "Próximo mês" }));
    expect(live).toHaveTextContent("Abril de 2025");
    expect(onMonthChange).toHaveBeenCalledWith(new Date(2025, 3, 1), {
      source: "next",
      range: { start: new Date(2025, 3, 1), end: new Date(2025, 3, 30) },
    });

    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(live).toHaveTextContent("Março de 2025");
  });

  it("mês controlado só muda quando a prop muda", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { rerender } = render(
      <StEventCalendar items={items} month="2025-03" onMonthChange={onMonthChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Próximo mês" }));
    expect(onMonthChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("grid", { name: "Março de 2025" })).toBeInTheDocument();
    rerender(<StEventCalendar items={items} month="2025-04" onMonthChange={onMonthChange} />);
    expect(screen.getByRole("grid", { name: "Abril de 2025" })).toBeInTheDocument();
  });

  it("seleciona o dia no clique (aria-selected) e chama onDayClick", async () => {
    const user = userEvent.setup();
    const onDayClick = vi.fn();
    const { container } = render(
      <StEventCalendar items={items} defaultMonth="2025-03" onDayClick={onDayClick} />,
    );
    await user.click(dayButton(container, "2025-03-10"));
    expect(container.querySelector('[data-day="2025-03-10"]')).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(container.querySelector('[data-day="2025-03-11"]')).toHaveAttribute(
      "aria-selected",
      "false",
    );
    expect(onDayClick.mock.calls[0][0]).toMatchObject({
      key: "2025-03-10",
      isSelected: false,
    });
    expect(onDayClick.mock.calls[0][0].items).toHaveLength(2);
  });

  it("seleção controlada segue a prop selectedDate", () => {
    const { container } = render(
      <StEventCalendar items={items} defaultMonth="2025-03" selectedDate="15/03/2025" />,
    );
    expect(container.querySelector('[data-day="2025-03-15"]')).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(dayButton(container, "2025-03-15")).toHaveAttribute("tabindex", "0");
  });

  it("o \"+N\" tem nome e abre todos os eventos do dia", async () => {
    const user = userEvent.setup();
    const onMoreClick = vi.fn();
    render(
      <StEventCalendar
        items={items}
        defaultMonth="2025-03"
        maxItemsPerDay={1}
        onMoreClick={onMoreClick}
      />,
    );
    expect(screen.queryByText("Evento C")).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: "Mostrar todos os 3 eventos de quinta-feira, 20 de março de 2025",
      }),
    );
    expect(onMoreClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Evento C")).toBeInTheDocument();
  });

  it("legenda é uma lista rotulada, com texto além da cor", async () => {
    const user = userEvent.setup();
    const onLegendClick = vi.fn();
    render(
      <StEventCalendar
        items={items}
        legends={legends}
        defaultMonth="2025-03"
        onLegendClick={onLegendClick}
      />,
    );
    const list = screen.getByRole("list", { name: "Legenda" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    await user.click(within(list).getByRole("button", { name: "Entregas" }));
    expect(onLegendClick.mock.calls[0][0]).toMatchObject({ id: "entrega" });
  });

  it("eventos não clicáveis trazem o nome da legenda em texto", () => {
    const { container } = render(
      <StEventCalendar items={items} legends={legends} defaultMonth="2025-03" />,
    );
    const chip = container.querySelector('[data-day="2025-03-10"] [data-slot="event-calendar-item"]');
    expect(chip).toHaveTextContent("Planejamento, Reuniões");
  });

  it("no loading mostra esqueletos e marca a grade com aria-busy", () => {
    const { container } = render(
      <StEventCalendar items={items} defaultMonth="2025-03" loading />,
    );
    expect(screen.getByRole("grid")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Planejamento")).not.toBeInTheDocument();
    expect(dayButton(container, "2025-03-10")).toHaveAccessibleName(
      "segunda-feira, 10 de março de 2025, carregando eventos",
    );
  });

  it("mostra emptyContent quando o mês não tem eventos", () => {
    render(
      <StEventCalendar items={items} defaultMonth="2025-05" emptyContent="Nenhum evento neste mês." />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum evento neste mês.");
  });

  it("não mostra emptyContent quando o mês tem eventos", () => {
    render(
      <StEventCalendar items={items} defaultMonth="2025-03" emptyContent="Nenhum evento neste mês." />,
    );
    expect(screen.queryByText("Nenhum evento neste mês.")).not.toBeInTheDocument();
  });

  it("não tem violações de acessibilidade", async () => {
    const { container } = render(
      <StEventCalendar
        items={items}
        legends={legends}
        defaultMonth="2025-03"
        defaultSelectedDate="2025-03-10"
        maxItemsPerDay={2}
        onItemClick={vi.fn()}
        onLegendClick={vi.fn()}
      />,
    );
    await expectNoA11yViolations(container);
  });

  it("não tem violações de acessibilidade (loading e vazio)", async () => {
    const { container } = render(
      <>
        <StEventCalendar items={items} defaultMonth="2025-03" loading />
        <StEventCalendar items={[]} defaultMonth="2025-03" emptyContent="Sem eventos" />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
