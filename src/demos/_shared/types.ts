import type { ReactNode } from "react";

/** Categorias usadas para agrupar as demos na navegação do app. */
export const DEMO_CATEGORIES = [
  "Dashboards",
  "UI",
  "Inputs",
  "Tabelas",
  "Gráficos",
  "Dados",
  "Navegação",
  "Layouts",
  "Loaders",
] as const;

export type DemoCategory = (typeof DEMO_CATEGORIES)[number];

export interface DemoSectionDefinition {
  /** Slug único dentro da demo (vira âncora: `#/<demo-id>/<section-id>`). */
  id: string;
  title: string;
  description?: ReactNode;
  /** Props relevantes exibidas como "chips" acima do preview (ex.: `variant="outline"`). */
  props?: string[];
  /** Termos extras para a busca. */
  keywords?: string[];
  /** Trecho de código opcional exibido abaixo do preview. */
  code?: string;
  /**
   * `"full"` remove o padding do preview (útil para dashboards e layouts).
   * `"center"` centraliza o conteúdo. Padrão: `"padded"`.
   */
  layout?: "padded" | "center" | "full";
  render: () => ReactNode;
}

export interface DemoDefinition {
  /** Slug único e estável da demo (ex.: `"button"`, `"dashboard-vendas"`). */
  id: string;
  title: string;
  category: DemoCategory;
  description: string;
  /** Nome(s) dos componentes exportados que a demo exercita. */
  components?: string[];
  keywords?: string[];
  sections: DemoSectionDefinition[];
}

/** Helper só para inferência de tipos nos arquivos `*.demo.tsx`. */
export function defineDemo(demo: DemoDefinition): DemoDefinition {
  return demo;
}
