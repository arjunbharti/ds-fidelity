export interface Median {
  value: number;
  /** true for the mean of the two middle values, false when it is the middle value itself */
  midpoint: boolean;
}

export function medianOf(values: readonly number[]): Median | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2
    ? { value: sorted[mid]!, midpoint: false }
    : { value: (sorted[mid - 1]! + sorted[mid]!) / 2, midpoint: true };
}

export function median(values: readonly number[]): number {
  const m = medianOf(values);
  if (!m) throw new Error("median of no values");
  return m.value;
}
