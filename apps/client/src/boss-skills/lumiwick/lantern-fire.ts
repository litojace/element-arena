// Lumiwick's standing fire: a ring of candle flames, on the wax of its Flame
// Ring, along a broken seal's rim and up out of a bowl whose lantern popped.
import { fireRing, type Ring } from "../../fire/ring";
import type { Stage } from "../kit/stage";
import { LANTERN_FIRE } from "./palette";

type LanternRing = Pick<
  Ring,
  "x" | "y" | "r" | "tall" | "apart" | "high" | "seed" | "ceiling" | "bare"
>;

/** A ring of its fire, out to `r`: what no camera sees is left out. */
export const lanternRing = (stage: Stage, ring: LanternRing) =>
  fireRing(stage.fx, {
    ...ring,
    squash: 1,
    time: stage.sway * 1000,
    tones: LANTERN_FIRE,
    room: (x, y) => (stage.sees(x, y, 60, 110) ? 1 : 0),
    depth: (y) => stage.depthOf(y),
    people: stage.people,
  });
