// What the Plaza map's pictures are made from (docs/plaza-paint.md, "The map's own pictures").
// map.spec.ts writes the files' hash beside the pictures
// (plaza/painted/map-inputs.json), and tests/unit/plaza-painted.test.ts
// compares it, so a new tree can't ship with a map
// of the old one.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const PLAZA_DIR = fileURLToPath(
  new URL("../../apps/client/src/plaza/", import.meta.url),
);
/** Where the Plaza's pictures live. */
export const PAINTED_DIR = PLAZA_DIR + "painted/";

/** One hash over every input's name and contents. */
export function inputsHash() {
  const hash = createHash("sha256");
  for (const file of ["plaza-map.ts", "paint/map.ts"])
    hash
      .update(file + "\0")
      .update(readFileSync(PLAZA_DIR + file, "utf8").replace(/\r\n/g, "\n"));
  for (const file of readdirSync(PAINTED_DIR).sort())
    if (file.endsWith(".webp") && !/^plaza-map-\d/.test(file))
      hash.update(file + "\0").update(readFileSync(PAINTED_DIR + file));
  return hash.digest("hex");
}
