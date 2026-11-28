import { TOKEN_REFERENCE } from "../sds.js";

export interface HardcodedValues {
  /** hex colours, rgb()/hsl() calls and px/rem/em sizes */
  hardcoded: number;
  samples: string[];
  tokens: number;
}

const HEX_COLOUR = /#[0-9a-fA-F]{3,8}\b/g;
const COLOUR_FUNCTION = /\b(rgba?|hsla?)\(/g;
const CSS_SIZE = /\b\d+(\.\d+)?(px|rem|em)\b/g;
// in TSX only sizes inside strings or style objects count, not numbers in prose or props
const TSX_SIZE = /["'`]\s*-?\d+(\.\d+)?(px|rem|em)\b|:\s*-?\d+(\.\d+)?(px|rem)\b/g;
const IMPORT_LINE = /^\s*import\s/;

export function hardcodedValues(text: string, isCss: boolean): HardcodedValues {
  const body = text
    .split("\n")
    .filter((line) => !IMPORT_LINE.test(line))
    .join("\n");
  const hex = body.match(HEX_COLOUR) ?? [];
  const colourFunctions = body.match(COLOUR_FUNCTION) ?? [];
  const sizes = body.match(isCss ? CSS_SIZE : TSX_SIZE) ?? [];
  return {
    hardcoded: hex.length + colourFunctions.length + sizes.length,
    samples: [...hex, ...colourFunctions, ...sizes].slice(0, 8),
    tokens: (body.match(TOKEN_REFERENCE) ?? []).length,
  };
}

export function addHardcodedValues(a: HardcodedValues, b: HardcodedValues): HardcodedValues {
  return {
    hardcoded: a.hardcoded + b.hardcoded,
    samples: [...a.samples, ...b.samples].slice(0, 8),
    tokens: a.tokens + b.tokens,
  };
}
