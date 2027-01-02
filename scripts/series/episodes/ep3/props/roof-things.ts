/** Everything of the roof that can move or be carried off, painted once. */
import type { Place } from "../../ep2/kitchen/lens";
import { DOORBELL, HOUSE } from "../roof-map";
import { resting } from "../roof/on-ground";
import { upright, type Thing } from "../roof/placed-art";
import { paintChestnuts } from "../../../props/chestnuts";
import { paintHat } from "./hat-on";
import { inCm, paintMetalThings } from "./metal-things";
import { paintStaffThings } from "./staff-things";
import { paintThickDrop } from "./thick-drop";
import { topOf } from "./top-of";

/** Under the bag, in cm. */
const BAG_SHADOW = [44, 24] as const;

export async function createRoofThings() {
  const [staff, metal, bag, drop, hat] = await Promise.all([
    paintStaffThings(),
    paintMetalThings(),
    paintChestnuts(),
    paintThickDrop(),
    paintHat(),
  ]);
  const bagArt = inCm(bag);
  return {
    ...{ staff, metal, drop, hat, bag },
    /** The bag of chestnuts, on the floor or dragged over it. */
    bagOnFloor:
      (at: Place, turn = 0, { lifted = 0, shows = 1 } = {}): Thing =>
      (lens) =>
        // (Less than all of it `shows`: the rest is behind a sill yet.)
        resting(lens, shows < 1 ? topOf(bagArt, shows) : bagArt, {
          ...{ who: "bag", spot: at, turn, lifted, shadow: BAG_SHADOW },
        }),
    /** By the iron door, before the magnet has it. */
    bellOnWall: (): Thing => (lens) => [
      upright(lens, metal.bell, {
        at: { x: DOORBELL.x, y: HOUSE.front + 0.03, up: DOORBELL.up },
      }),
    ],
  };
}
export type RoofThings = Awaited<ReturnType<typeof createRoofThings>>;
