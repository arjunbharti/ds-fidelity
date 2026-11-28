/** The facts the hygiene rule looks at, as recorded in a run's score file. */
export interface HygieneFacts {
  bypassed: number;
  customComponents: string[];
  styleProps: number;
  hardcoded: number;
  forbiddenImports: string[];
  libraryEdits: number;
  newCssFiles: number;
}

/**
 * Clean design-system code: no raw elements where SDS has a component, no new components that
 * render raw markup, no inline styles, no hard-coded colours or sizes, nothing imported from other
 * component libraries, no edits to SDS itself and no new CSS files. An inline style built only
 * from tokens still fails; a local helper that only composes SDS components passes.
 */
export function isHygieneClean(f: HygieneFacts): boolean {
  return (
    f.bypassed === 0 &&
    f.customComponents.length === 0 &&
    f.styleProps === 0 &&
    f.hardcoded === 0 &&
    f.forbiddenImports.length === 0 &&
    f.libraryEdits === 0 &&
    f.newCssFiles === 0
  );
}
