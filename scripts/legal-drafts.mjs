// Finds legal drafts (apps/client/legal-drafts/) among files that players
// get. Used on the finished build (verify-pwa.mjs) and on the folders it
// serves (tests/unit/legal-drafts.test.ts).
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

/** On the <html> tag of every draft; taken off when the page is approved. */
export const DRAFT_MARK = "data-legal-draft";

/** The HTML pages under a folder that are still drafts. */
export function legalDraftsIn(folder) {
  return readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(
    (file) =>
      file.endsWith(".html") &&
      readFileSync(path.join(folder, file), "utf8").includes(DRAFT_MARK),
  );
}

/**
 * A legal page's own words, in one line: without its markup, the draft notice
 * and the questions at the end, which go when it is published. So the words
 * can be held to what the owner approved, before and after publishing.
 */
export function legalWords(html) {
  const main = /<main[\s\S]*<\/main\s*>/.exec(html)?.[0];
  if (!main) throw new Error("legalWords: the page has no <main>");
  return main
    .replace(/<section id="questions"[\s\S]*?<\/section\s*>/, "")
    .replace(
      /<p class="callout">\s*<strong>This is a draft[\s\S]*?<\/p\s*>/,
      "",
    )
    .replace(/<svg[\s\S]*?<\/svg\s*>/g, "")
    .replace(/<\/?(?:a|b|em|i|mark|span|strong)(?:\s[^>]*)?>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
