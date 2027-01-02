/** The towel with nobody under it, in the air where a head was a moment ago.
 *  (On the floor: towel-heap.ts.) */
import { newCanvas, type Picture } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { clamp, mix } from "../../../engine/time";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { resting } from "../roof/on-ground";
import type { Thing } from "../roof/placed-art";
import { drawLooseTowel } from "./towel-in-mitts";

/** Its picture, in cm about its upper fold; pixels a cm. */
const SHEET = { wide: 90, high: 70, over: 28, dense: 8 } as const;
/** Spread as on a head. */
const SPREAD = 1.75;

function paintLoose(): Picture {
  const { dense, over } = SHEET,
    { canvas, c } = newCanvas(SHEET.wide * dense, SHEET.high * dense),
    unit = (CM / RIG_TALL) * SPREAD;
  c.scale(dense, dense);
  c.translate(SHEET.wide / 2, over);
  c.scale(unit, unit);
  drawLooseTowel(c);
  return {
    ...{ canvas, x: -SHEET.wide / 2, y: -over },
    ...{ w: SHEET.wide, h: SHEET.high },
  };
}
/** Its lower edge `at.up` over the floor, turned by `turn` degrees. */
function towelLetGo(at: Place, turn: number): Thing {
  const art = paintLoose();
  return (lens) =>
    resting(lens, art, {
      ...{ who: "towel", spot: at, lifted: at.up, turn },
      ...{ shadow: [56, 20], own: 0.55, layer: 4 },
    });
}
/** From its wearer's feet to its lower edge, in heights. */
const OVER_FEET = 0.37,
  FALLS_FOR = 0.36;
/** It slips off who wore it there, whose feet were at `from`, and has been
 *  falling for so many seconds: to the floor at `to`. */
export const towelSlipsOff = (
  from: Place,
  to: number,
  falls: number,
  turn: number,
): Thing =>
  towelLetGo(
    {
      x: mix(from.x, to, clamp(falls / FALLS_FOR)),
      y: from.y,
      up: Math.max(0, from.up + OVER_FEET - 4.9 * Math.max(0, falls) ** 2),
    },
    turn,
  );
