// What a modeled den's pictures are made from (docs/lobby-dens.md, "Dens
// modeled in Blender"): the Blender scripts here, those of the kits they use
// and the den's places. tests/unit/den-modeled.test.ts fails when any changed.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";
import { reachedScripts } from "../python-inputs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const HERE = "scripts/den-blender/";
/** Where its scripts look for a module, in this order (comickit.py). */
const FOLDERS = [HERE, "scripts/comic-blender/", "scripts/trail-blender/"];
const DENS = "apps/client/src/lobby-dens/";
const PLACES = DENS + "modeled/";

export const PAINTED_DIR = `${ROOT}${DENS}painted/`;
/** The hash each den's pictures were made with. */
export const HASHES = PAINTED_DIR + "models.json";

/** The dens modeled in Blender: those with their places noted. */
export const MODELED = readdirSync(ROOT + PLACES)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.slice(0, -".json".length));

/** Where a den's pictures lie in its drawing, by name. */
export const placesOf = (
  den: string,
): Record<string, { x: number; y: number; w: number; h: number }> =>
  JSON.parse(readFileSync(`${ROOT}${PLACES}${den}.json`, "utf8")).pictures;

/** The files a den's pictures come from, relative to the repository. */
export function modelFiles(den: string): string[] {
  const own = readdirSync(`${ROOT}${HERE}${den}`)
    .filter((f) => f.endsWith(".py"))
    .map((f) => `${HERE}${den}/${f}`);
  return [
    ...reachedScripts(
      [`${HERE}render.py`, `${HERE}paint_den.py`, ...own],
      FOLDERS,
    ),
    `${PLACES}${den}.json`,
  ];
}
export const modelHash = (den: string): string => hashOf(modelFiles(den));
export const madeWith = (): Record<string, string> =>
  JSON.parse(readFileSync(HASHES, "utf8"));
