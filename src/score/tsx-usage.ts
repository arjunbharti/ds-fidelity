import ts from "typescript";
import { ELEMENTS_WITH_SDS_COMPONENT, FORBIDDEN_IMPORTS, isSdsModule } from "../sds.js";

/** How a TSX file builds its page: SDS components versus raw elements, styles and imports. */
export interface TsxUsage {
  forbiddenImports: string[];
  /** PascalCase functions that render raw elements or inline styles: new components */
  localComponents: string[];
  /** PascalCase functions that only compose SDS components: allowed */
  helperComponents: string[];
  sdsElements: number;
  intrinsicElements: number;
  /** raw elements where SDS has a component (<button>, <p>, <img> ...) */
  bypassed: number;
  bypassedTags: Record<string, number>;
  styleProps: number;
  /** capitalised JSX elements that do not come from SDS */
  customElements: number;
}

// PascalCase, but not ALL_CAPS data constants
const isPascal = (name: string) => /^[A-Z][a-z0-9]/.test(name) && /[a-z]/.test(name);
const isRawTag = (tag: string) => /^[a-z]/.test(tag);

type JsxTagNode = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
const isJsxTag = (node: ts.Node): node is JsxTagNode =>
  ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node);
const isStyleAttribute = (node: ts.Node, sf: ts.SourceFile) =>
  ts.isJsxAttribute(node) && node.name.getText(sf) === "style";

/** Raw elements plus inline styles anywhere under `root`. */
function rawMarkup(root: ts.Node, sf: ts.SourceFile): number {
  let count = 0;
  const walk = (node: ts.Node) => {
    if (isJsxTag(node) && isRawTag(node.tagName.getText(sf))) count++;
    if (isStyleAttribute(node, sf)) count++;
    ts.forEachChild(node, walk);
  };
  walk(root);
  return count;
}

/** A function declaration or a const initialised with a function, if its name is PascalCase. */
function componentDeclaration(node: ts.Node): { name: string; body: ts.Node } | null {
  if (ts.isFunctionDeclaration(node) && node.name && isPascal(node.name.text)) {
    return { name: node.name.text, body: node };
  }
  if (
    ts.isVariableDeclaration(node) &&
    ts.isIdentifier(node.name) &&
    isPascal(node.name.text) &&
    node.initializer &&
    (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
  ) {
    return { name: node.name.text, body: node.initializer };
  }
  return null;
}

function importedNames(node: ts.ImportDeclaration): string[] {
  const clause = node.importClause;
  const names: string[] = [];
  if (clause?.name) names.push(clause.name.text);
  if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
    for (const element of clause.namedBindings.elements) names.push(element.name.text);
  }
  return names;
}

export function analyzeTsx(fileName: string, text: string): TsxUsage {
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const moduleOf = new Map<string, string>();
  const usage: TsxUsage = {
    forbiddenImports: [],
    localComponents: [],
    helperComponents: [],
    sdsElements: 0,
    intrinsicElements: 0,
    bypassed: 0,
    bypassedTags: {},
    styleProps: 0,
    customElements: 0,
  };

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      if (FORBIDDEN_IMPORTS.some((re) => re.test(specifier))) {
        usage.forbiddenImports.push(specifier);
      }
      for (const name of importedNames(node)) moduleOf.set(name, specifier);
    }
    const component = componentDeclaration(node);
    if (component) {
      const list = rawMarkup(component.body, sf) > 0 ? "localComponents" : "helperComponents";
      usage[list].push(component.name);
    }
    if (isJsxTag(node)) {
      const tag = node.tagName.getText(sf);
      if (isRawTag(tag)) {
        usage.intrinsicElements++;
        if (ELEMENTS_WITH_SDS_COMPONENT.has(tag)) {
          usage.bypassed++;
          usage.bypassedTags[tag] = (usage.bypassedTags[tag] ?? 0) + 1;
        }
      } else {
        const specifier = moduleOf.get(tag.split(".")[0]!);
        if (specifier && isSdsModule(specifier)) usage.sdsElements++;
        else usage.customElements++;
      }
      for (const attribute of node.attributes.properties) {
        if (isStyleAttribute(attribute, sf)) usage.styleProps++;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return usage;
}
