export interface LookNote {
  text: string;
  examples: string[];
  count: number;
}

/** "x off -624px: Office Chair" becomes "Text shifted 624px left", grouped with its examples. */
function headline(note: string): string {
  const shift = /^x off (-?\d+)px: /.exec(note);
  if (shift) {
    const px = Number(shift[1]);
    return `Text shifted ${Math.abs(px)}px ${px < 0 ? "left" : "right"}`;
  }
  if (note.startsWith("type ")) {
    const [from = "", to = ""] = note.slice(5).split(":")[0]!.split("->");
    // the scorer compares size, weight and colour but only prints size and weight
    return from === to ? "Text colour differs" : `Type differs: ${from} → ${to}`;
  }
  if (note.startsWith("missing:")) return "Text missing from the page";
  return note.split(":")[0]!;
}

/** The scorer's fidelity notes, grouped into a few readable lines. */
export function lookNotes(notes: string[]): LookNote[] {
  const groups = new Map<string, string[]>();
  for (const note of notes) {
    const key = headline(note);
    const at = note.indexOf(": ");
    const example = at >= 0 ? note.slice(at + 2) : "";
    groups.set(key, [...(groups.get(key) ?? []), example]);
  }
  return [...groups].map(([text, examples]) => ({
    text,
    examples: examples.filter(Boolean).slice(0, 3),
    count: examples.length,
  }));
}
