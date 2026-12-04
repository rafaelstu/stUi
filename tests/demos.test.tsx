import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// ECharts precisa de canvas real; no smoke test basta um placeholder.
vi.mock("echarts-for-react", () => ({
  default: () => <div data-testid="echarts" />,
}));

const { demos } = await import("@/demos/registry");
const { searchDemos } = await import("@/demos/search");

describe("registro de demos", () => {
  it("tem ids únicos e seções com ids únicos", () => {
    const ids = demos.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const demo of demos) {
      const sectionIds = demo.sections.map((s) => s.id);
      expect(new Set(sectionIds).size, demo.id).toBe(sectionIds.length);
      expect(demo.sections.length, demo.id).toBeGreaterThan(0);
    }
  });

  describe.each(demos.map((d) => [d.id, d] as const))("%s", (_id, demo) => {
    it.each(demo.sections.map((s) => [s.id, s] as const))(
      "seção %s renderiza sem erro",
      (_sid, section) => {
        const { unmount } = render(<>{section.render()}</>);
        unmount();
      },
    );
  });
});

describe("busca de demos", () => {
  it("ignora acentos e caixa", () => {
    const results = searchDemos(demos, "BOTAO");
    expect(results.some((r) => r.demo.id === "button")).toBe(true);
  });

  it("exige que todos os termos casem", () => {
    expect(searchDemos(demos, "button zzzinexistente")).toHaveLength(0);
  });

  it("sem termos retorna todas as demos", () => {
    expect(searchDemos(demos, "   ")).toHaveLength(demos.length);
  });

  it("aponta as seções que casaram", () => {
    const button = searchDemos(demos, "tamanhos").find((r) => r.demo.id === "button");
    expect(button?.sections.map((s) => s.id)).toContain("tamanhos");
  });
});
