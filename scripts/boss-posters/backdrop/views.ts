// Where each modeled arena stands behind its boss, and a poster's camera as the
// numbers behind.py reads. The camera itself is the poster's own (../page).
import { writeFileSync } from "node:fs";
import path from "node:path";
import { raidModelId } from "../../../apps/client/src/courts/model-ids";
import { modelOf } from "../../court-blender/models";
import type { Picture, PictureName } from "../page/poster";
import { POSTERS } from "../page/posters";

interface Stands {
  arena: Parameters<typeof raidModelId>[0];
  /** The spot of the arena (px) under the poster's (0, 0, 0). */
  spot: [x: number, y: number];
  /** How many of Blender's units (100 px across) one of the poster's is: the
   * smaller, the larger the arena stands round the boss. */
  units: number;
}
export const STANDS: Record<string, Stands> = {
  emberwing: { arena: "sky-terrace", spot: [600, 130], units: 0.3 },
  somnara: { arena: "cloud-deck", spot: [800, 230], units: 0.36 },
  tidewyrm: { arena: "lagoon", spot: [800, 260], units: 0.27 },
  gloomshade: { arena: "lantern-yard", spot: [800, 150], units: 0.3 },
};
export function viewOf(boss: string, name: PictureName) {
  const stands = STANDS[boss],
    picture: Picture | undefined = POSTERS[boss]?.pictures[name];
  if (!stands || !picture)
    throw new Error(
      `no backdrop for ${boss} ${name}: bosses are ${Object.keys(STANDS).join(", ")}`,
    );
  const { arena, ...where } = stands,
    { size, eye, bosses, places } = picture;
  return {
    boss,
    layout: modelOf(raidModelId(arena)).layout,
    ...where,
    size,
    eye,
    bosses,
    places,
  };
}
export function writeView(folder: string, boss: string, name: PictureName) {
  const file = path.join(folder, `${boss}-${name}.json`);
  writeFileSync(file, JSON.stringify(viewOf(boss, name)));
}
