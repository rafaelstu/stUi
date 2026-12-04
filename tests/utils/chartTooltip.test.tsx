import { describe, expect, it } from "vitest";
import { buildChartTooltip, escapeTooltipHtml } from "@/utils/chartTooltip";

describe("escapeTooltipHtml", () => {
  it("escapa os caracteres especiais de HTML", () => {
    expect(escapeTooltipHtml(`<img src=x onerror="a()">&'`)).toBe(
      "&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;",
    );
  });
});

describe("buildChartTooltip", () => {
  it("monta título, série e linhas extras", () => {
    const html = buildChartTooltip({
      title: "Janeiro",
      seriesName: "Vendas",
      value: "R$ 10",
      extraRows: [{ label: "Média", value: "R$ 8" }],
    });
    expect(html).toContain("Janeiro");
    expect(html).toContain("Vendas: <strong>R$ 10</strong>");
    expect(html).toContain("Média: <strong>R$ 8</strong>");
  });

  it("escapa título, nome e valor vindos de dados externos", () => {
    const html = buildChartTooltip({
      title: "<script>x</script>",
      seriesName: "<b>s</b>",
      value: "<i>1</i>",
    });
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<b>");
    expect(html).not.toContain("<i>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("aceita ícone como string HTML e como elemento React", () => {
    const comString = buildChartTooltip({ title: "t", seriesName: "s", value: "1", seriesIcon: "<svg id='a'></svg>" });
    expect(comString).toContain("<svg id='a'></svg>");
    const comElemento = buildChartTooltip({ title: "t", seriesName: "s", value: "1", seriesIcon: <svg data-x="1" /> as never });
    expect(comElemento).toContain("data-x");
  });
});
