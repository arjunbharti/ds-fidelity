const Z95 = 1.959963984540054;

/** Wilson score interval for a proportion of `passes` in `n`. */
function wilson(passes: number, n: number, z = Z95): [number, number] {
  const p = passes / n;
  const denominator = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / denominator;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denominator;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

/**
 * The difference a/n1 - b/n2 between two pass rates with a 95% confidence interval, by Newcombe's
 * hybrid score method (method 10 in Newcombe 1998, no continuity correction).
 */
export function rateDifference(a: number, n1: number, b: number, n2: number) {
  const p1 = a / n1;
  const p2 = b / n2;
  const [l1, u1] = wilson(a, n1);
  const [l2, u2] = wilson(b, n2);
  const difference = p1 - p2;
  return {
    difference,
    low: difference - Math.sqrt((p1 - l1) ** 2 + (u2 - p2) ** 2),
    high: difference + Math.sqrt((u1 - p1) ** 2 + (p2 - l2) ** 2),
  };
}
