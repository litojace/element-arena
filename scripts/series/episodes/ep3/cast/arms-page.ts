/** In the page: one of the cast in the film's clothes with its arms in the
 *  poses a scene bends them to, from every side. For draw-bent.mts. */
import type { Facing } from "../../../../../apps/client/src/animation/controller";
import { atRest, both, posesOf } from "../../../engine/arm-poses";
import type { ArmPose } from "../../../engine/arms";
import type { Who } from "./dressed";
import { openDressed, strip } from "./dressed-studio";

const AT = { x: 540, y: 900, tall: 640 } as const;
const CUT = { wide: 640, over: 800, high: 860 } as const;
const COLUMNS = 4;

export async function drawArms(who: Who) {
  const { studio, draw } = await openDressed(who),
    { front, side } = posesOf(who);
  const shown: readonly (readonly [Facing, ArmPose[]])[] = [
    ["down", atRest(who, { fromUs: true })],
    ["down", both(front.belly)],
    ["down", both(front.offers, front.hangs)],
    ["up", both(front.hangs)],
    ["right", atRest(who, { fromUs: false })],
    ["right", both(side.farHolds, side.holds)],
    ["left", both(side.farHangs, side.points)],
    ["left", both(side.farReaches, side.reaches)],
  ];
  const sheet = strip(shown.length, COLUMNS, CUT.wide, CUT.high);
  shown.forEach(([facing, arms], i) => {
    draw(
      0,
      () => ({
        ...({ facing, mood: "normal", mouth: "own" } as const),
        empty: true,
        act: () => {},
      }),
      () => ({ id: who, ...AT, arms }),
    );
    sheet.add(i, studio.canvas, AT.x - CUT.wide / 2, AT.y - CUT.over);
  });
  return sheet.url();
}
