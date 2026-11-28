import {
  asArray,
  asNumber,
  asObject,
  asString,
  asStringArray,
  readJson,
  type JsonObject,
} from "../json.js";

/**
 * The site's written content: prose, links, and the numbers as the write-up reports them. The
 * builder checks every reported number against the data, so the prose cannot drift from it.
 */
export interface SiteContent {
  repository: string;
  /** templates with {repo}, {id} and {page} */
  links: { code: string; log: string; writeup: string };
  pValues: { note: string } & Record<string, Record<string, number> | string>;
  passRule: string[];
  rulesHygiene: { model: string; p: number };
  /** passed through as written: hand-checked counts, excerpts and examples */
  findings: JsonObject;
  caveats: string[];
}

export function loadContent(file: string): SiteContent {
  const o = asObject(readJson(file), file);
  const links = asObject(o.links, "links");
  const pValues = asObject(o.pValues, "pValues");
  const reported: SiteContent["pValues"] = { note: asString(pValues.note, "pValues.note") };
  for (const [comparison, groups] of Object.entries(pValues)) {
    if (comparison === "note") continue;
    const values = asObject(groups, `pValues.${comparison}`);
    reported[comparison] = Object.fromEntries(
      Object.entries(values).map(([g, p]) => [g, asNumber(p, `pValues.${comparison}.${g}`)]),
    );
  }
  const hygiene = asObject(o.rulesHygiene, "rulesHygiene");
  const findings = asObject(o.findings, "findings");
  for (const name of ["hackExcerpt", "dsWayExcerpt"]) {
    const excerpt = asObject(asObject(findings.faqs, "findings.faqs")[name], name);
    asString(excerpt.run, `${name}.run`);
    asArray(excerpt.files, `${name}.files`, (f, at) => {
      const file = asObject(f, at);
      return { path: asString(file.path, `${at}.path`), code: asString(file.code, `${at}.code`) };
    });
  }
  return {
    repository: asString(o.repository, "repository"),
    links: {
      code: asString(links.code, "links.code"),
      log: asString(links.log, "links.log"),
      writeup: asString(links.writeup, "links.writeup"),
    },
    pValues: reported,
    passRule: asStringArray(o.passRule, "passRule"),
    rulesHygiene: {
      model: asString(hygiene.model, "rulesHygiene.model"),
      p: asNumber(hygiene.p, "rulesHygiene.p"),
    },
    findings,
    caveats: asStringArray(o.caveats, "caveats"),
  };
}

export const fillLink = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
