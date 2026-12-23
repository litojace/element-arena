import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import type { FxParticle } from "./skin-fx";

/**
 * Where an entrance's floor is. Entrances get the feet line's origin as
 * their `y` (as every Look effect does; the rig passes its ground less
 * `fighterFeet`), and the floor, where the shadow and the feet are, is
 * `WORLD_ART.fighterFeet` lower.
 */
export const entranceFloor = (y: number, sc: number) =>
  y + WORLD_ART.fighterFeet * sc;

/**
 * A shockwave on the floor: centred on the ground point under the fighter
 * and drawn behind it, so its ring never crosses the body (owner, 16 Dec:
 * rings over bodies were turned down twice; the entrances' floor rings
 * used to lie at the origin, a ring at waist or knee height over the
 * fighter).
 */
export function floorShock(
  emit: (p: FxParticle) => void,
  x: number,
  y: number,
  sc: number,
  ring: Pick<FxParticle, "size" | "color" | "life"> & Partial<FxParticle>,
) {
  emit({
    vx: 0,
    vy: 0,
    ...ring,
    x,
    y: entranceFloor(y, sc),
    shape: "shock",
    behind: true,
  });
}
