/**
 * The Instagram pictures' 2.0 cast (docs/instagram.md, "Champions 2.0"): each
 * fighter's selection drawing, drawn by the game's creatureSvg with the 2.0
 * designs switched on (tests/visual/harness/casts.ts, as VISUAL_CAST=polished
 * does), written where make-posts.mjs reads it.
 *
 *   npx tsx scripts/instagram/export-cast-2-0.ts
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { showCast } from "../../tests/visual/harness/casts";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { redesignOf } from "../../apps/client/src/champion-redesign/registry";

showCast("polished");
for (const id of FIGHTER_IDS) {
  if (!redesignOf(id)) throw new Error(`export-cast-2-0: ${id} has no 2.0 design`);
  const folder = resolve("apps/client/public/assets/fighters", id);
  writeFileSync(resolve(folder, "selection.svg"), creatureSvg(id));
}
console.log(`2.0 drawings for ${FIGHTER_IDS.length} fighters`);
