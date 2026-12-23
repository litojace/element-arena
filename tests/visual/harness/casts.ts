// DEMO ONLY: the redesigned casts a visual run can ask for by name.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../../apps/client/src/champion-redesign/index";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import { trialCast } from "../../../apps/client/src/champion-redesign/plush/arm-trial";
import {
  useRedesign,
  useRedesignCrops,
  type Crops,
} from "../../../apps/client/src/champion-redesign/registry";
import { RIG_BOUNDS as POLISHED_BOUNDS } from "../../../apps/client/src/animation/rig-bounds.polished.data";
import type { RigBoundsData } from "../../../apps/client/src/animation/rig-bounds";

/**
 * The first sketches, direction A ("polished"), and the trials of how some of
 * its champions rest their arms (arm-trial.ts; "one": one drawing for both
 * the resting and the raised arm).
 */
const CASTS = {
  sketch: REDESIGNS,
  polished: POLISHED,
  "arms-down": trialCast("down"),
  "arms-down-one": trialCast("down", true),
  "arms-own": trialCast("own"),
};
export type RedesignCast = keyof typeof CASTS;
/** Their measured crops (scripts/rig-bounds), where a cast has been measured. */
const BOUNDS: Partial<Record<RedesignCast, RigBoundsData>> = {
  polished: POLISHED_BOUNDS,
};

/** Crop every look as it was measured: a skin's box, else its champion's own. */
function useBounds({ looks }: RigBoundsData) {
  for (const [key, views] of Object.entries(looks)) {
    const own = looks[key.split("~")[0]];
    useRedesignCrops(
      key,
      Object.fromEntries(
        Object.entries(own).map(([dir, parts]) => [
          dir,
          { ...parts, ...views[dir] },
        ]),
      ) as Crops,
    );
  }
}

/** Draw every champion of `cast` in its design, cropped as measured, from now on. */
export function showCast(cast: RedesignCast) {
  if (!CASTS[cast])
    throw new Error(
      `harness/casts.ts: no cast "${cast}" (${Object.keys(CASTS).join(", ")})`,
    );
  for (const [id, design] of Object.entries(CASTS[cast]))
    useRedesign(id as CharacterId, design);
  const bounds = BOUNDS[cast];
  if (bounds) useBounds(bounds);
}
