import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StPageLayout } from "@/layouts/st-page-layout";
import { StPageSkeleton } from "@/layouts/st-page-skeleton";
import { expectNoA11yViolations } from "../a11y";

const slot = (container: HTMLElement, name: string) => container.querySelector(`[data-slot="${name}"]`);

describe("StPageLayout", () => {
  it("renderiza header, conteúdo e footer; sem header/footer não cria wrappers", () => {
    const { container, rerender } = render(
      <StPageLayout header={<h1>Topo</h1>} footer={<p>Base</p>}>
        <p>Meio</p>
      </StPageLayout>,
    );
    expect(slot(container, "st-page-layout-header")).toHaveTextContent("Topo");
    expect(slot(container, "st-page-layout-footer")).toHaveTextContent("Base");
    rerender(<StPageLayout>Só meio</StPageLayout>);
    expect(slot(container, "st-page-layout-header")).toBeNull();
    expect(slot(container, "st-page-layout-footer")).toBeNull();
  });

  it("pinado: header/footer ficam fora da área rolável", () => {
    const { container } = render(
      <StPageLayout header="H" footer="F">
        C
      </StPageLayout>,
    );
    const conteudo = slot(container, "st-page-layout-content")!;
    expect(conteudo.contains(slot(container, "st-page-layout-header"))).toBe(false);
    expect(conteudo.contains(slot(container, "st-page-layout-footer"))).toBe(false);
  });

  it("não pinado: header/footer rolam dentro do conteúdo ou do root", () => {
    const { container, rerender } = render(
      <StPageLayout header="H" footer="F" footerPinned={false}>
        C
      </StPageLayout>,
    );
    const conteudo = slot(container, "st-page-layout-content")!;
    expect(conteudo.contains(slot(container, "st-page-layout-footer"))).toBe(true);
    rerender(
      <StPageLayout header="H" footer="F" headerPinned={false}>
        C
      </StPageLayout>,
    );
    expect(slot(container, "st-page-layout-content")!.contains(slot(container, "st-page-layout-header"))).toBe(true);
    rerender(
      <StPageLayout header="H" footer="F" headerPinned={false} footerPinned={false}>
        C
      </StPageLayout>,
    );
    expect(slot(container, "st-page-layout")!.contains(slot(container, "st-page-layout-footer"))).toBe(true);
  });

  it("contentLabel vira região focável; contentRef aponta para o conteúdo", async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <StPageLayout contentLabel="Texto" contentRef={ref}>
        <p>Conteúdo</p>
      </StPageLayout>,
    );
    const regiao = screen.getByRole("region", { name: "Texto" });
    expect(regiao).toHaveAttribute("tabindex", "0");
    expect(ref.current).toBe(regiao);
    await expectNoA11yViolations(container);
  });

  it("sem contentLabel a área não é focável", () => {
    const { container } = render(<StPageLayout>C</StPageLayout>);
    expect(slot(container, "st-page-layout-content")).not.toHaveAttribute("tabindex");
  });
});

describe("StPageSkeleton", () => {
  it("anuncia um único status ocupado", async () => {
    const { container } = render(<StPageSkeleton />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status", { name: "Carregando página..." })).toHaveAttribute("aria-busy", "true");
    await expectNoA11yViolations(container);
  });

  it("controla a quantidade de blocos", () => {
    const { container } = render(<StPageSkeleton metricsCount={2} chartCount={0} listRows={4} />);
    expect(container.querySelector('[data-slot="st-page-skeleton-metrics"]')!.children).toHaveLength(2);
    expect(container.querySelector('[data-slot="st-page-skeleton-charts"]')).toBeNull();
    expect(container.querySelector('[data-slot="st-page-skeleton-list"]')!.children).toHaveLength(4);
  });

  it("zero esconde blocos e valores inválidos viram zero", () => {
    const { container } = render(<StPageSkeleton metricsCount={Number.NaN} chartCount={-1} listRows={0} showTitle={false} />);
    expect(container.querySelector('[data-slot="st-page-skeleton-metrics"]')).toBeNull();
    expect(container.querySelector('[data-slot="st-title-skeleton"]')).toBeNull();
  });

  it("showFooter e usePageLayout=false", () => {
    const { container } = render(<StPageSkeleton showFooter usePageLayout={false} />);
    expect(container.querySelector('[data-slot="st-page-layout"]')).toBeNull();
    expect(container.querySelector(".border-t")).toBeInTheDocument();
  });

  it("children substitui os blocos padrão; ariaLabel customizado", () => {
    render(
      <StPageSkeleton ariaLabel="Carregando relatório...">
        <p>Custom</p>
      </StPageSkeleton>,
    );
    expect(screen.getByText("Custom")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Carregando relatório..." })).toBeInTheDocument();
  });
});
