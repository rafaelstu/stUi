import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";

export interface ChartTooltipRow {
  label: string;
  value: string;
  icon?: string | ReactElement;
}

export interface ChartTooltipConfig {
  /** Título do tooltip (ex.: período). */
  title: string;
  /** Nome da série. */
  seriesName: string;
  /** Valor já formatado. */
  value: string;
  /**
   * Ícone ao lado da série: string com HTML/SVG ou um elemento React
   * (ex.: `<TrendingUp size={12} />` do lucide).
   */
  seriesIcon?: string | ReactElement;
  /** Linhas extras abaixo da série (ex.: média). */
  extraRows?: ChartTooltipRow[];
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Escapa texto para uso seguro dentro do HTML do tooltip. Títulos, nomes
 * de séries e valores costumam vir de dados externos (API): sem escape, um
 * nome como `<img onerror=...>` seria interpretado como HTML.
 */
export function escapeTooltipHtml(text: string): string {
  return String(text).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

function tooltipRow(
  label: string,
  value: string,
  icon?: string | ReactElement,
): string {
  const iconHtml =
    typeof icon === "string"
      ? icon
      : icon
        ? renderToStaticMarkup(icon)
        : "";
  return `<div style="display: flex; align-items: center; gap: 5px; font-size: 12px;">${iconHtml ? `${iconHtml} ` : ""}${escapeTooltipHtml(label)}: <strong>${escapeTooltipHtml(value)}</strong></div>`;
}

/**
 * Monta o HTML do tooltip dos gráficos (título + linha da série).
 * Elementos React são serializados para SVG string. Textos (título,
 * rótulos e valores) são escapados; só os ícones aceitam HTML.
 */
export function buildChartTooltip({
  title,
  seriesName,
  value,
  seriesIcon,
  extraRows = [],
}: ChartTooltipConfig): string {
  return [
    `<div style="text-align: start;">${escapeTooltipHtml(title)}</div>`,
    '<hr style="margin: 4px 0; border: 0; border-top: 1px solid currentColor; opacity: 0.2;"/>',
    tooltipRow(seriesName, value, seriesIcon),
    ...extraRows.map((row) => tooltipRow(row.label, row.value, row.icon)),
  ].join("");
}
