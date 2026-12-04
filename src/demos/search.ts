import type { DemoDefinition, DemoSectionDefinition } from "./_shared/types";

/** Minúsculas e sem acentos: "Gráfico" casa com "grafico". */
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export interface DemoSearchResult {
  demo: DemoDefinition;
  score: number;
  /** Seções cujo próprio texto casou com a busca. */
  sections: DemoSectionDefinition[];
}

function sectionText(section: DemoSectionDefinition) {
  return [
    section.title,
    typeof section.description === "string" ? section.description : "",
    ...(section.props ?? []),
    ...(section.keywords ?? []),
  ].join(" ");
}

/**
 * Busca por termos (todos precisam aparecer, em qualquer campo da demo).
 * Pontuação: título > componentes > palavras-chave/categoria > descrição/seções.
 */
export function searchDemos(
  demos: DemoDefinition[],
  query: string,
): DemoSearchResult[] {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return demos.map((demo) => ({ demo, score: 0, sections: [] }));
  }

  const results: DemoSearchResult[] = [];
  for (const demo of demos) {
    const fields: [string, number][] = [
      [demo.title, 10],
      [(demo.components ?? []).join(" "), 6],
      [[demo.category, ...(demo.keywords ?? [])].join(" "), 4],
      [demo.description, 2],
      [demo.sections.map(sectionText).join(" "), 1],
    ];
    const normalized = fields.map(([text, weight]) => [normalizeText(text), weight] as const);

    let score = 0;
    let allMatch = true;
    for (const term of terms) {
      let best = 0;
      for (const [text, weight] of normalized) {
        if (text.includes(term)) best = Math.max(best, weight);
      }
      if (best === 0) {
        allMatch = false;
        break;
      }
      score += best;
    }
    if (!allMatch) continue;
    if (normalizeText(demo.title).startsWith(terms[0])) score += 5;

    const sections = demo.sections.filter((s) => {
      const text = normalizeText(sectionText(s));
      return terms.some((t) => text.includes(t));
    });
    results.push({ demo, score, sections });
  }

  return results.sort((a, b) => b.score - a.score);
}
