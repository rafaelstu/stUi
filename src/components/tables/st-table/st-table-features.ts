import type { ComponentType, CSSProperties } from "react";
import {
  aggregationFn_count,
  aggregationFn_max,
  aggregationFn_mean,
  aggregationFn_min,
  aggregationFn_sum,
  cellSelectionFeature,
  cellSpanningFeature,
  columnFilteringFeature,
  constructFilterFn,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  coreFeatures,
  createExpandedRowModel,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_arrIncludesSome,
  filterFn_between,
  filterFn_equals,
  filterFn_equalsString,
  filterFn_endsWith,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_includesString,
  filterFn_startsWith,
  filterFn_weakEquals,
  globalFilteringFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowPinningFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";

/**
 * Meta por coluna do StTable (slot `columnMeta` — sem declaration merging).
 * Lido via `column.columnDef.meta`.
 */
export type StTableColumnMeta = {
  /**
   * Nome legível da coluna para leitores de tela, menus e anúncios
   * (útil quando `header` é JSX). Padrão: `header` se for string, senão o id.
   */
  label?: string;
  /** Placeholder do filtro de texto padrão da coluna. */
  filterPlaceholder?: string;
  /** Largura aplicada no th/td (`width`). */
  width?: CSSProperties["width"];
  /** Alinhamento do conteúdo (`textAlign`). */
  align?: CSSProperties["textAlign"];
  /** Valores numéricos: fonte mono + tabular-nums. */
  numeric?: boolean;
  /**
   * Linha de total no footer com soma da coluna. O hook injeta
   * `aggregationFn: "sum"` automaticamente (sobrescrevível por coluna).
   */
  sum?: boolean;
  /**
   * Mostra o filtro desta coluna folha. Default: true.
   * Colunas de grupo nunca têm filtro próprio.
   */
  filterable?: boolean;
  /**
   * UI customizada de filtro (substitui o input de texto padrão).
   * Recebe o valor atual e o setter ligados na coluna.
   */
  filter?: ComponentType<StTableCustomFilterProps>;
  /**
   * Fixa a coluna já no estado inicial.
   * `start`/`left` = esquerda; `end`/`right` = direita (LTR).
   * Funciona independentemente de `enableColumnPinning` (que controla
   * apenas a fixação interativa pelo menu).
   */
  pinned?: "start" | "end" | "left" | "right";
};

/** Props do filtro customizado (`meta.filter`). */
export type StTableCustomFilterProps = {
  columnId: string;
  filterValue: unknown;
  setFilterValue: (value: unknown) => void;
};

/** Normaliza texto para busca: minúsculas e sem acentos ("Ação" → "acao"). */
export function normalizeStTableText(value: unknown): string {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Filtro de texto padrão do StTable: "contém", sem diferenciar
 * maiúsculas/minúsculas nem acentos. Funciona também com números
 * (o valor é convertido para string), ao contrário do `auto` do TanStack,
 * que escolheria `inNumberRange` e interpretaria "12" como o intervalo [1, 2].
 */
export const filterFn_includesText = constructFilterFn({
  filter: (dataValue: string | undefined, filterValue: string) =>
    dataValue != null && dataValue.includes(filterValue),
  autoRemove: (value: unknown) =>
    value === undefined || value === null || value === "",
  resolveFilterValue: (value: unknown) => normalizeStTableText(value).trim(),
  resolveDataValue: (value: unknown) =>
    value == null ? undefined : normalizeStTableText(value),
});

/**
 * Feature set do StTable, declarado fora de componente (recomendação v9).
 * Tree-shakable: só o que está aqui vai para o bundle.
 */
export const stTableFeatures = tableFeatures({
  ...coreFeatures,
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnResizingFeature,
  rowSelectionFeature,
  rowExpandingFeature,
  rowAggregationFeature,
  rowPinningFeature,
  rowPaginationFeature,
  cellSelectionFeature,
  cellSpanningFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  expandedRowModel: createExpandedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: {
    basic: sortFn_basic,
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
  },
  filterFns: {
    includesText: filterFn_includesText,
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
    startsWith: filterFn_startsWith,
    endsWith: filterFn_endsWith,
    inNumberRange: filterFn_inNumberRange,
    inDateRange: filterFn_inDateRange,
    between: filterFn_between,
    equals: filterFn_equals,
    weakEquals: filterFn_weakEquals,
    arrIncludes: filterFn_arrIncludes,
    arrIncludesSome: filterFn_arrIncludesSome,
  },
  aggregationFns: {
    sum: aggregationFn_sum,
    count: aggregationFn_count,
    mean: aggregationFn_mean,
    min: aggregationFn_min,
    max: aggregationFn_max,
  },
  columnMeta: {} as StTableColumnMeta,
});

export type StTableFeatures = typeof stTableFeatures;
