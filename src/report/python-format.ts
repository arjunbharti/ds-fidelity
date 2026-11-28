/**
 * The published v1.0 tables (summary.md) were written by a Python script. These reproduce
 * Python's number formatting so the tables regenerate byte for byte: rounding is half to even on
 * the exact binary value, and a float always prints with a decimal point ("28.0").
 */

/** Python's format(x, ".Nf"). toFixed is exact too, but rounds exact ties away from zero. */
export function formatFixed(x: number, digits: number): string {
  const rounded = x.toFixed(digits);
  const expansion = Math.abs(x).toFixed(100);
  const beyond = expansion.slice(expansion.indexOf(".") + 1 + digits);
  const isTie = /^50*$/.test(beyond);
  if (!isTie || Number(rounded.at(-1)) % 2 === 0) return rounded;
  return (Math.sign(x) * (Math.abs(Number(rounded)) - 10 ** -digits)).toFixed(digits);
}

/** Python's round(x, digits) on a float. */
export const roundHalfEven = (x: number, digits: number) => Number(formatFixed(x, digits));

/** Python's repr() of a float. */
export function formatFloat(x: number): string {
  const abs = Math.abs(x);
  if (abs !== 0 && (abs < 1e-4 || abs >= 1e16)) {
    const [mantissa, exponent = ""] = x.toExponential().split("e");
    return `${mantissa}e${exponent[0]}${exponent.slice(1).padStart(2, "0")}`;
  }
  return Number.isInteger(x) ? `${x}.0` : String(x);
}
