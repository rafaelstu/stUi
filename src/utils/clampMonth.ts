/** Limita `date` ao primeiro dia do mês de `min`/`max`, quando informados. */
export function clampMonthToRange(
  date: Date,
  min: Date | null,
  max: Date | null,
): Date {
  if (min) {
    const minMonth = new Date(min.getFullYear(), min.getMonth(), 1);
    if (date < minMonth) return minMonth;
  }
  if (max) {
    const maxMonth = new Date(max.getFullYear(), max.getMonth(), 1);
    if (date > maxMonth) return maxMonth;
  }
  return date;
}
