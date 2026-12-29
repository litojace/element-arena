/** Everything of the roof that can move or be carried off, painted once. */
import { partyHat } from "../cast/party-hat";
import { rasterize } from "../../../engine/paint";
import { DOORBELL, HOUSE } from "../roof-map";
import { upright, type Thing } from "../roof/placed-art";
import { paintMug } from "./cocoa";
import { paintMetalThings } from "./metal-things";

/** All of the hat, in a champion's own art units about its brim's middle. */
const HAT = { x: -24, y: -50, w: 48, h: 62 } as const;

export async function createRoofThings() {
  const [metal, mug, hat] = await Promise.all([
    paintMetalThings(),
    paintMug(),
    rasterize(
      "birthday hat",
      partyHat({ x: 0, y: 0, turned: 0 }),
      { ...HAT },
      8,
    ),
  ]);
  return {
    ...{ metal, mug, hat },
    /** By the iron door, before the magnet has it. */
    bellOnWall: (): Thing => (lens) => [
      upright(lens, metal.bell, {
        at: { x: DOORBELL.x, y: HOUSE.front + 0.03, up: DOORBELL.up },
      }),
    ],
  };
}
export type RoofThings = Awaited<ReturnType<typeof createRoofThings>>;
