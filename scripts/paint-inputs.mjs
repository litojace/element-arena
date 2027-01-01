// What a set of painted pictures is made from, for the story's scenery and
// trails (scripts/story-paint, scripts/trail-paint): the painter files found
// by following their imports, and one hash over their text. A picture's
// hash beside it tells a test when its painter has changed since.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
/** A relative import that is there when the code runs (`import type` isn't). */
const IMPORT =
  /(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["'](\.[^"']+)["']/g;

/** The file an import names: code goes without its ending, data with it. */
const fileOf = (path) => (path.endsWith(".json") ? path : path + ".ts");

/**
 * The files `entries` are painted from: themselves and what they import,
 * all relative to the repository, sorted. An import inside one of `follow`
 * (folders) is followed on; one of `leaves` (files) counts, but not what it
 * imports; anything else is art borrowed from elsewhere, left out.
 */
export function paintedFrom(entries, { follow, leaves = [] }) {
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    if (!existsSync(ROOT + file))
      throw new Error(`paint-inputs: no file ${file}`);
    seen.add(file);
    if (leaves.includes(file)) return;
    for (const [, path] of readFileSync(ROOT + file, "utf8").matchAll(IMPORT)) {
      const to = relative(ROOT, join(ROOT, dirname(file), fileOf(path)));
      if (leaves.includes(to) || follow.some((dir) => to.startsWith(dir)))
        visit(to);
    }
  };
  entries.forEach(visit);
  return [...seen].sort();
}

/** One hash over every file's name and text. */
export function hashOf(files) {
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(file + "\0");
    hash.update(readFileSync(ROOT + file, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\0");
  }
  return hash.digest("hex");
}
