/**
 * Two-sided exact sign test. `better` units favour one side and `worse` the other; ties are left
 * out. Returns the probability, if neither side were better, of a split at least as lopsided.
 */
export function signTest(better: number, worse: number): number {
  const n = better + worse;
  if (n === 0) return 1;
  let tail = 0;
  let choose = 1; // C(n, i), starting at i = 0
  for (let i = 0; i <= Math.min(better, worse); i++) {
    tail += choose;
    choose = (choose * (n - i)) / (i + 1);
  }
  return Math.min(1, (2 * tail) / 2 ** n);
}
