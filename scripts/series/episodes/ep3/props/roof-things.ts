/** Everything of the roof that can move or be carried off, painted once. */
import type { Place } from "../../ep2/kitchen/lens";
import { partyHat } from "../cast/party-hat";
import { rasterize } from "../../../engine/paint";
import { DOORBELL, HOUSE } from "../roof-map";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { paintChestnuts } from "../../../props/chestnuts";
import { paintMug } from "./cocoa";
import { inCm, paintMetalThings } from "./metal-things";
import { paintStaffThings } from "./staff-things";
import { paintThickDrop } from "./thick-drop";
import { paintTowel } from "./towel";

/** All of the hat, in a champion's own art units about its brim's middle. */
const HAT = { x: -24, y: -50, w: 48, h: 62 } as const;

/** Under the bag, in cm, and how high the middle of its drawing is, in units. */
const BAG_SHADOW = [44, 24] as const,
  BAG_MIDDLE = 0.13;

export async function createRoofThings() {
  const [staff, metal, mug, bag, towel, drop, hat] = await Promise.all([
    paintStaffThings(),
    paintMetalThings(),
    paintMug(),
    paintChestnuts(),
    paintTowel(),
    paintThickDrop(),
    rasterize(
      "birthday hat",
      partyHat({ x: 0, y: 0, turned: 0 }),
      { ...HAT },
      8,
    ),
  ]);
  return {
    ...{ staff, metal, mug, towel, drop, hat, bag },
    /** The bag of chestnuts, on the floor or dragged over it. */
    bagOnFloor:
      (at: Place, turn = 0): Thing =>
      (lens) => [
        shadowUnder(lens, at, BAG_SHADOW),
        upright(lens, inCm(bag), {
          ...{ turn, at: { ...at, up: at.up + BAG_MIDDLE } },
        }),
      ],
    /** By the iron door, before the magnet has it. */
    bellOnWall: (): Thing => (lens) => [
      upright(lens, metal.bell, {
        at: { x: DOORBELL.x, y: HOUSE.front + 0.03, up: DOORBELL.up },
      }),
    ],
  };
}
export type RoofThings = Awaited<ReturnType<typeof createRoofThings>>;
