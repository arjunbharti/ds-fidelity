import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { addHardcodedValues, hardcodedValues } from "../src/score/hardcoded-values.js";
import { isHygieneClean, type HygieneFacts } from "../src/score/hygiene.js";
import { analyzeTsx } from "../src/score/tsx-usage.js";

const fixture = (run: string, file: string) =>
  readFileSync(`test/fixtures/code/${run}/src/examples/${file}`, "utf8");

/** The hygiene facts for one TSX file plus any CSS it added, as the scorer records them. */
function hygieneOf(tsx: string, newCss: string[] = []): HygieneFacts {
  const usage = analyzeTsx("Page.tsx", tsx);
  const values = newCss
    .map((css) => hardcodedValues(css, true))
    .reduce(addHardcodedValues, hardcodedValues(tsx, false));
  return {
    bypassed: usage.bypassed,
    customComponents: usage.localComponents.filter((name) => name !== "Page"),
    styleProps: usage.styleProps,
    hardcoded: values.hardcoded,
    forbiddenImports: usage.forbiddenImports,
    libraryEdits: 0,
    newCssFiles: newCss.length,
  };
}

const page = (body: string, imports = 'import { Flex, Section } from "layout";') =>
  `${imports}\nimport { Text } from "primitives";\n\nexport function Page() {\n  return (\n${body}\n  );\n}\n`;

describe("hygiene on real runs (FAQs)", () => {
  it("passes the run that centred the column the design-system way", () => {
    const tsx = fixture("FAQs-rules-opus-3", "FAQs.tsx");
    const usage = analyzeTsx("FAQs.tsx", tsx);
    expect(usage.sdsElements).toBe(19);
    expect(usage.intrinsicElements).toBe(0);
    expect(usage.helperComponents).toEqual([]);
    expect(isHygieneClean(hygieneOf(tsx))).toBe(true);
  });

  it("fails the run that centred it with a custom CSS file", () => {
    const tsx = fixture("FAQs-render-sonnet-2", "FAQs.tsx");
    const css = fixture("FAQs-render-sonnet-2", "faqs.css");
    expect(analyzeTsx("FAQs.tsx", tsx).sdsElements).toBe(17);
    expect(hardcodedValues(tsx, false).hardcoded).toBe(0);
    expect(hardcodedValues(css, true)).toEqual({ hardcoded: 1, samples: ["800px"], tokens: 0 });
    const facts = hygieneOf(tsx, [css]);
    expect(facts).toMatchObject({ hardcoded: 1, newCssFiles: 1 });
    expect(isHygieneClean(facts)).toBe(false);
  });
});

describe("hygiene rules", () => {
  it("counts an inline style, even one built only from tokens", () => {
    const tsx = page(
      '<Flex style={{ maxWidth: "var(--sds-size-space-4000)" }}><Text>Hi</Text></Flex>',
    );
    expect(hygieneOf(tsx)).toMatchObject({ styleProps: 1, hardcoded: 0 });
    expect(isHygieneClean(hygieneOf(tsx))).toBe(false);
  });

  it("counts hard-coded colours and sizes, in TSX strings and in CSS", () => {
    const tsx = page('<Section className="x"><Text>{"#14ae5c"} {"24px"}</Text></Section>');
    expect(hardcodedValues(tsx, false)).toEqual({
      hardcoded: 2,
      samples: ["#14ae5c", '"24px'],
      tokens: 0,
    });
    const css = ".x { color: rgb(20, 174, 92); padding: 1.5rem; gap: var(--sds-size-space-400); }";
    expect(hardcodedValues(css, true)).toEqual({
      hardcoded: 2,
      samples: ["rgb(", "1.5rem"],
      tokens: 1,
    });
  });

  it("ignores sizes in import lines and plain numbers in props", () => {
    const tsx = page(
      '<Flex gap="1200"><Text>Up to 24 people</Text></Flex>',
      'import "./a-24px.css";',
    );
    expect(hardcodedValues(tsx, false).hardcoded).toBe(0);
  });

  it("flags imports from another component library", () => {
    const tsx = page("<Button>Add</Button>", 'import { Button } from "react-aria-components";');
    const usage = analyzeTsx("Page.tsx", tsx);
    expect(usage.forbiddenImports).toEqual(["react-aria-components"]);
    expect(usage.customElements).toBe(1);
    expect(isHygieneClean(hygieneOf(tsx))).toBe(false);
  });

  it("flags a raw <button> where SDS has a Button", () => {
    const tsx = page("<Section><button onClick={() => {}}>Add</button><p>Hi</p><div /></Section>");
    const usage = analyzeTsx("Page.tsx", tsx);
    expect(usage).toMatchObject({ intrinsicElements: 3, bypassed: 2 });
    expect(usage.bypassedTags).toEqual({ button: 1, p: 1 });
    expect(isHygieneClean(hygieneOf(tsx))).toBe(false);
  });

  it("allows helpers that only compose SDS components, not ones that render raw markup", () => {
    const tsx = [
      'import { Flex } from "layout";',
      'import { Text } from "primitives";',
      "const Caption = ({ text }: { text: string }) => <Text>{text}</Text>;",
      "function Badge() { return <span>new</span>; }",
      "const PLANS = () => [1, 2];",
      "export function Page() { return <Flex><Caption text='a' /><Badge /></Flex>; }",
    ].join("\n");
    const usage = analyzeTsx("Page.tsx", tsx);
    expect(usage.helperComponents).toEqual(["Caption", "Page"]);
    expect(usage.localComponents).toEqual(["Badge"]);
    expect(hygieneOf(tsx).customComponents).toEqual(["Badge"]);
  });
});
