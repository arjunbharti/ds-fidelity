/** What the harness needs to know about Figma's Simple Design System (SDS). */

/** The file each run has to write, relative to the workspace. */
export const componentFile = (page: string) => `src/examples/${page}.tsx`;

/**
 * Class-name roots of SDS components. The renderer records every class on the page that starts
 * with one of these, which is how the scorer compares variants.
 */
export const COMPONENT_CLASS_ROOTS =
  /^(tag|tag-button|button|button-group|section|flex|flex-item|grid|panel|hero|image|text|text-price|text-list|navigation|navigation-button|card|notification|avatar|avatar-group|icon|dialog|table|accordion)-/;
