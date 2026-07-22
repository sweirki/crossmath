export type NumberCounts = Map<number, number>;

export function countsOf(values: number[]): NumberCounts {
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

export function decrement(counts: NumberCounts, value: number): boolean {
  const count = counts.get(value) ?? 0;
  if (count <= 0) return false;
  if (count === 1) counts.delete(value); else counts.set(value, count - 1);
  return true;
}

export function increment(counts: NumberCounts, value: number): void {
  counts.set(value, (counts.get(value) ?? 0) + 1);
}

export function expandedValues(counts: NumberCounts): number[] {
  return [...counts.entries()].flatMap(([value, count]) => Array<number>(count).fill(value));
}

export function sameMultiset(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const ac = countsOf(a);
  const bc = countsOf(b);
  if (ac.size !== bc.size) return false;
  return [...ac.entries()].every(([value, count]) => bc.get(value) === count);
}
