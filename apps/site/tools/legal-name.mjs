// The owner's legal name on the Terms and the privacy page. This repository
// is public, so the pages hold a placeholder and the name comes from Render's
// setting LEGAL_NAME when the site is built (docs/terms-of-use.md).
//
// The game's build fills its pages through apps/client/build-tools/legal-pages.ts. The
// website is built from apps/site alone, so it has its own copy of this file
// (apps/site/tools/legal-name.mjs, written by legal-pages.mjs; a test keeps
// the two the same).
//
// No message here ever says the name: build logs are kept.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export const LEGAL_NAME_PLACEHOLDER = "{{LEGAL_NAME}}";
/** What a build that serves no players shows (a test run, a developer's). */
export const SAMPLE_NAME = "Sample Name (not a published page)";

const HTML = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/**
 * The name to put on the pages. Render builds what players get, so there a
 * missing or unfinished name stops the build; the live site stays as it was.
 */
export function legalNameFor(env) {
  const name = env.LEGAL_NAME?.trim() ?? "";
  if (!name && !env.RENDER) return SAMPLE_NAME;
  const problem = !name
    ? "is missing"
    : /[{}[\]<>\r\n]/.test(name) || !/\p{L}/u.test(name)
      ? "doesn't look like a name"
      : null;
  if (problem)
    throw new Error(
      `LEGAL_NAME ${problem}. The Terms and the privacy page can't be published without the legal name. Set it in Render: this service → Environment (docs/terms-of-use.md, "The legal name").`,
    );
  return name;
}

/** Put the name on every page under `folder` that has a place for it. */
export function fillLegalPages(folder, env = process.env) {
  const pages = readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".html"))
    .map((file) => ({
      file,
      html: readFileSync(path.join(folder, file), "utf8"),
    }))
    .filter(({ html }) => html.includes(LEGAL_NAME_PLACEHOLDER));
  if (!pages.length) return [];
  const name = legalNameFor(env).replace(/[&<>"]/g, (mark) => HTML[mark]);
  for (const { file, html } of pages)
    writeFileSync(
      path.join(folder, file),
      html.replaceAll(LEGAL_NAME_PLACEHOLDER, () => name),
    );
  return pages.map(({ file }) => file);
}
