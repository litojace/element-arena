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
