import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { ease, type Move } from "./champion-moves";

/**
 * Beaten but fine, for the end of a lost match: the head sinks, the ears
 * and arms hang, and a slow breath goes on. The same for every champion,
 * under the tired face of its own (expression.ts, art/mouths.ts).
 */
export const beatenMove: Move = (s) => {
  const down = ease(s.t, 0, 0.5);
  s.p.head.y += (6 + s.sway(1.6) * 0.8) * down;
  s.p.head.rotation = -0.07 * down;
  s.p.ears.y += 3 * down;
  // The chin lies over what is round the neck (frontPartOrder) and presses it
  // down, still in sight. A belt stays up, clear of the feet.
  if (s.scarfAtNeck) s.p.scarf.y += 5.5 * down;
  s.p.armL.rotation = -0.12 * down;
  s.p.armR.rotation = 0.12 * down;
  s.p.tail.rotation = 0.35 * down;
  // It sinks onto its feet, which stay where they stand.
  const sink = 0.05 * down;
  s.squash(1 + 0.03 * down, 1 - sink);
  s.move(0, WORLD_ART.fighterFeet * sink);
};
