/**
 * One line per look, with a hash of every drawing the game makes of it
 * without a story face: each part, view and mood, "beaten" included, at both
 * sizes. Run it on two checkouts and compare the two files: if they are the
 * same, nothing drawn outside the comics has changed, to the bit.
 *
 *   npx tsx scripts/story-faces/todays-drawings.ts <out.txt> [part/parts, as 1/4]
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import {
  creatureSvgRenderer,
  MOODS,
} from "../../apps/client/src/creature-design";
import { partsFor } from "../../apps/client/src/animation/assets";
import {
  canonicalIds,
  RIG_DIRS,
  rigLooks,
} from "../../apps/client/src/animation/rig-drawings";

const [out, share = "1/1"] = process.argv.slice(2);
if (!out) throw new Error("todays-drawings: name the file to write");
const [part, parts] = share.split("/").map(Number);
let drawings = 0;
const looks = rigLooks().filter(
  (_, i, { length }) => Math.floor((i * parts) / length) === part - 1,
);
const lines = looks.map(({ key, id, look }) => {
  const hash = createHash("sha256");
  for (const small of [false, true])
    for (const dir of RIG_DIRS)
      for (const mood of ["normal", ...MOODS, "beaten"] as const) {
        const render = creatureSvgRenderer(
          id,
          dir,
          mood,
          look,
          false,
          "rest",
          small,
        );
        for (const layer of partsFor(id)) {
          hash.update(
            `${dir} ${mood} ${layer} ${canonicalIds(render(layer))}\n`,
          );
          drawings++;
        }
      }
  return `${key} ${hash.digest("hex")}`;
});
writeFileSync(out, `${lines.join("\n")}\n`);
console.log(`${lines.length} looks, ${drawings} drawings: ${out}`);
