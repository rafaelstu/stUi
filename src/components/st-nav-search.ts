import type { StNavGroupData, StNavItem } from "./st-nav-group";

type MatchMode = "exact" | "fuzzy";

interface SearchableNode {
  title: string;
  description?: string;
  url?: string;
  keywords?: string[];
}

interface CachedWords {
  title: string;
  description?: string;
  url?: string;
  keywords?: string[];
  words: string[];
}

/** Palavras curtas sem valor para a busca em PT-BR. */
const STOPWORDS = new Set([
  "a",
  "o",
  "as",
  "os",
  "e",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "para",
  "por",
  "com",
  "um",
  "uma",
]);

/** Tamanho mínimo do termo para aceitar erro de digitação. */
const FUZZY_MIN_LENGTH = 4;

const normalizeSearch = (value: string) =>
  value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[̀-ͯ]/g, "");

const tokenize = (value?: string): string[] =>
  value
    ? normalizeSearch(value)
        .replace(/[^a-z0-9]+/g, " ")
        .split(" ")
        .filter(Boolean)
    : [];

const withoutStopwords = (words: string[]) =>
  words.filter((word) => !STOPWORDS.has(word));

const wordsCache = new WeakMap<SearchableNode, CachedWords>();

/**
 * Palavras pesquisáveis de um item ou grupo: título, URL, `keywords` e
 * as palavras da `description` sem stopwords. O resultado fica em cache
 * por objeto e é recalculado se algum desses campos mudar.
 */
const getNodeWords = (node: SearchableNode): string[] => {
  const cached = wordsCache.get(node);
  if (
    cached &&
    cached.title === node.title &&
    cached.description === node.description &&
    cached.url === node.url &&
    cached.keywords === node.keywords
  ) {
    return cached.words;
  }

  const words = Array.from(
    new Set([
      ...tokenize(node.title),
      ...tokenize(node.url),
      ...(node.keywords ?? []).flatMap((keyword) => tokenize(keyword)),
      ...withoutStopwords(tokenize(node.description)),
    ]),
  );

  wordsCache.set(node, {
    title: node.title,
    description: node.description,
    url: node.url,
    keywords: node.keywords,
    words,
  });

  return words;
};

/**
 * Indica se a distância de Damerau-Levenshtein (variante OSA) entre `a` e
 * `b` é no máximo `max`. Para cedo quando a linha inteira passa do limite.
 */
const isWithinDistance = (a: string, b: string, max: number): boolean => {
  const n = a.length;
  const m = b.length;
  if (Math.abs(n - m) > max) return false;

  let prevPrev = new Array<number>(m + 1).fill(0);
  let prev = Array.from({ length: m + 1 }, (_, j) => j);
  let curr = new Array<number>(m + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    curr[0] = i;
    let rowMin = i;

    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, prevPrev[j - 2] + 1);
      }

      curr[j] = value;
      if (value < rowMin) rowMin = value;
    }

    if (rowMin > max) return false;
    [prevPrev, prev, curr] = [prev, curr, prevPrev];
  }

  return prev[m] <= max;
};

const termMatchesWord = (term: string, word: string, mode: MatchMode) => {
  if (word.startsWith(term)) return true;
  if (term.length >= 3 && word.includes(term)) return true;
  if (mode === "exact" || term.length < FUZZY_MIN_LENGTH) return false;

  const max = term.length <= 5 ? 1 : 2;
  if (isWithinDistance(term, word, max)) return true;

  // Cobre quem ainda está digitando: compara com o início da palavra.
  return (
    word.length > term.length &&
    isWithinDistance(term, word.slice(0, term.length), max)
  );
};

const matchTerms = (node: SearchableNode, terms: string[], mode: MatchMode) => {
  const words = getNodeWords(node);
  return terms.map((term) =>
    words.some((word) => termMatchesWord(term, word, mode)),
  );
};

const getQueryTerms = (query: string) => {
  const tokens = tokenize(query);
  const meaningful = withoutStopwords(tokens);
  return Array.from(new Set(meaningful.length > 0 ? meaningful : tokens));
};

const filterGroups = (
  groups: StNavGroupData[],
  terms: string[],
  mode: MatchMode,
): StNavGroupData[] => {
  const filterItems = (
    items: StNavItem[],
    context: boolean[],
  ): StNavItem[] =>
    items.reduce<StNavItem[]>((acc, item) => {
      const own = matchTerms(item, terms, mode);
      const combined = context.map((matched, index) => matched || own[index]);

      if (own.some(Boolean) && combined.every(Boolean)) {
        acc.push(item);
        return acc;
      }

      const children = item.items?.length
        ? filterItems(item.items, combined)
        : [];
      if (children.length > 0) {
        acc.push({ ...item, items: children });
      }

      return acc;
    }, []);

  return groups.reduce<StNavGroupData[]>((acc, group) => {
    const own = matchTerms(group, terms, mode);
    if (own.every(Boolean)) {
      acc.push(group);
      return acc;
    }

    const items = filterItems(group.items ?? [], own);
    if (items.length > 0) {
      acc.push({ ...group, items });
    }

    return acc;
  }, []);
};

/**
 * Filtra os grupos mantendo a hierarquia dos itens encontrados.
 *
 * - A busca ignora acentos e maiúsculas e separa a consulta em palavras.
 *   Stopwords ("de", "da", "por"…) são ignoradas, exceto quando a consulta
 *   só tem stopwords.
 * - Cada palavra da consulta precisa aparecer no título, na URL, nas
 *   `keywords` ou na `description` (sem stopwords) do item ou de um dos
 *   seus ancestrais, em qualquer ordem. O próprio item precisa conter pelo
 *   menos uma das palavras. Ex.: "vendas periodo" encontra
 *   "Vendas › Por período".
 * - Quando o grupo contém todas as palavras, o grupo inteiro é mantido.
 * - Quando um item corresponde, o item e seus descendentes são mantidos.
 * - Quando apenas um descendente corresponde, os itens-pai são mantidos
 *   somente com o caminho que leva até o resultado.
 * - Se nada corresponder de forma exata, a busca tenta de novo aceitando
 *   pequenos erros de digitação (1 letra até 5 letras, 2 letras a partir
 *   de 6) em palavras com 4 letras ou mais.
 * - A ordem original dos grupos e itens é mantida.
 */
export function filterStNavGroups(
  groups: StNavGroupData[],
  query: string,
): StNavGroupData[] {
  const source = groups ?? [];
  const terms = getQueryTerms(query);
  if (terms.length === 0) return source;

  const exact = filterGroups(source, terms, "exact");
  if (exact.length > 0) return exact;

  return filterGroups(source, terms, "fuzzy");
}

/* -------------------------------------------------------------------------- */
/* Utilitários de árvore                                                       */
/* -------------------------------------------------------------------------- */

/** Indica se o item ou algum descendente aponta para `url`. */
export function stNavItemContainsUrl(item: StNavItem, url?: string): boolean {
  if (!url) return false;
  if (item.url === url) return true;
  return item.items?.some((child) => stNavItemContainsUrl(child, url)) ?? false;
}

/**
 * Lista as folhas (itens sem filhos) dos grupos, em ordem de exibição.
 * Útil para contar resultados da busca ou montar atalhos.
 */
export function collectStNavLeaves(groups: StNavGroupData[]): StNavItem[] {
  const leaves: StNavItem[] = [];
  const visit = (items: StNavItem[] = []) => {
    for (const item of items) {
      if (item.items?.length) visit(item.items);
      else leaves.push(item);
    }
  };
  for (const group of groups ?? []) visit(group.items);
  return leaves;
}

/** Quantidade de folhas (itens navegáveis) nos grupos. */
export function countStNavLeaves(groups: StNavGroupData[]): number {
  return collectStNavLeaves(groups).length;
}

/**
 * Encontra os itens com as `urls` informadas, na ordem de `urls`
 * (ex.: a ordem em que o usuário favoritou). URLs inexistentes são ignoradas
 * e cada URL aparece uma vez só.
 */
export function findStNavItemsByUrls(
  groups: StNavGroupData[],
  urls: string[],
): StNavItem[] {
  if (!urls?.length) return [];
  const byUrl = new Map<string, StNavItem>();
  const visit = (items: StNavItem[] = []) => {
    for (const item of items) {
      if (item.url && !byUrl.has(item.url)) byUrl.set(item.url, item);
      if (item.items?.length) visit(item.items);
    }
  };
  for (const group of groups ?? []) visit(group.items);
  const seen = new Set<string>();
  return urls.reduce<StNavItem[]>((acc, url) => {
    const item = byUrl.get(url);
    if (item && !seen.has(url)) {
      seen.add(url);
      acc.push(item);
    }
    return acc;
  }, []);
}
