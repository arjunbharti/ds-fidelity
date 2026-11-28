const logFactorials: number[] = [0];

function logFactorial(n: number): number {
  for (let i = logFactorials.length; i <= n; i++) {
    logFactorials[i] = logFactorials[i - 1]! + Math.log(i);
  }
  return logFactorials[n]!;
}

const logChoose = (n: number, k: number) => logFactorial(n) - logFactorial(k) - logFactorial(n - k);

/**
 * Two-sided Fisher's exact test for two proportions, `a` of `n1` against `b` of `n2`: the
 * probability, with both margins fixed, of a table at least as unlikely as the one observed.
 */
export function fisherExact(a: number, n1: number, b: number, n2: number): number {
  const successes = a + b;
  const logP = (x: number) =>
    logChoose(n1, x) + logChoose(n2, successes - x) - logChoose(n1 + n2, successes);
  // the same relative tolerance as R and SciPy, so tables as likely as the observed one count
  const cutoff = logP(a) + Math.log1p(1e-7);
  let p = 0;
  for (let x = Math.max(0, successes - n2); x <= Math.min(successes, n1); x++) {
    const lp = logP(x);
    if (lp <= cutoff) p += Math.exp(lp);
  }
  return Math.min(1, p);
}
