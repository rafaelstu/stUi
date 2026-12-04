export type MonthRange = {
  from: Date | null;
  to: Date | null;
};

export type MonthRangeSelection = {
  range: MonthRange;
  lastSelectedMonth: Date;
};

export function monthIndex(date: Date | null): number | null {
  return date ? date.getFullYear() * 12 + date.getMonth() : null;
}

export function orderRange(first: Date, second: Date): MonthRange {
  return (monthIndex(first) ?? 0) <= (monthIndex(second) ?? 0)
    ? { from: first, to: second }
    : { from: second, to: first };
}

export function isSameMonthRange(
  first: MonthRange,
  second: MonthRange,
): boolean {
  return (
    monthIndex(first.from) === monthIndex(second.from) &&
    monthIndex(first.to) === monthIndex(second.to)
  );
}

export function getPreviousMonthAnchor(
  range: MonthRange,
  previousSelection: MonthRangeSelection | null,
): Date | null {
  if (!range.from || !range.to) return null;

  if (previousSelection && isSameMonthRange(previousSelection.range, range)) {
    return previousSelection.lastSelectedMonth;
  }

  // External values do not carry click order; use the end month as the anchor.
  return range.to;
}

export function completePendingMonthRange(
  draft: MonthRange,
  anchor: Date | null,
): MonthRange | null {
  return draft.from && !draft.to && anchor
    ? orderRange(draft.from, anchor)
    : null;
}
