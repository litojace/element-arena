import { FACE } from "../art/creature-scale";
import { NEAR, onStem } from "../champion-redesign/lumoth-antennae";
import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

/** What hangs on Lumoth's antennae, a place for each one that shows it. */
type Spot = readonly [number, number];

/** A redesigned antenna's stem at `u` (0 its root, 1 its light), on each. */
function stemSpots(k: Kit, u: number, drop: number): Spot[] {
  const { s, cx, cy } = FACE;
  const [x, y] = onStem(u, k.side ? NEAR : undefined);
  const out = s * (x - cx),
    at = cy + s * (y - cy) + drop;
  // The profile is drawn facing left: the near antenna leans back from it.
  return k.side
    ? [[cx - k.side * out, at]]
    : [
        [cx - out, at],
        [cx + out, at],
      ];
}

/** How far under a redesigned antenna's light its lantern hangs, on a thread. */
const THREAD = 25;
/** How much of that thread shows above a lantern's middle: today only its loop. */
export const lanternThread = (k: Kit) => (redesignOf(k.id) ? THREAD - 4 : 9);
/** Lanterns that hang from the lights at the tips. */
export const antennaLanterns = (k: Kit): Spot[] =>
  redesignOf(k.id)
    ? stemSpots(k, 1, THREAD)
    : (k.side ? [k.side * 22] : [-42, 42]).map((dx) => [k.hx + dx, k.ht - 2]);

/** Lanterns tied on where the antennae leave the head, at height `y` today. */
export const antennaRoots = (k: Kit, y: number): Spot[] => {
  if (redesignOf(k.id)) return stemSpots(k, 0.2, 0);
  const x = k.hx + k.side * 2;
  return (k.side ? [k.side * 6] : [-22, 22]).map((dx) => [x + dx, y]);
};
