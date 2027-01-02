/** The towel with nobody under it: in the air where a head was a moment ago, and
 *  then in a heap on the floor, from shot 33 until the lights are out. */
import { newCanvas, type Picture } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { resting } from "../roof/on-ground";
import type { Thing } from "../roof/placed-art";
import { drawLooseTowel } from "./towel-in-mitts";

/** Its picture, in cm about its upper fold; pixels a cm. */
const SHEET = { wide: 90, high: 70, over: 28, dense: 8 } as const;
/** Spread as on a head, and so wide and low in its heap. */
const SPREAD = 1.75,
  HEAP = { wide: 0.95, high: 0.36 } as const;

function paintLoose(wide: number, high: number): Picture {
  const { dense, over } = SHEET,
    { canvas, c } = newCanvas(SHEET.wide * dense, SHEET.high * dense),
    unit = (CM / RIG_TALL) * SPREAD;
  c.scale(dense, dense);
  c.translate(SHEET.wide / 2, over);
  c.scale(unit * wide, unit * high);
  drawLooseTowel(c);
  return {
    ...{ canvas, x: -SHEET.wide / 2, y: -over },
    ...{ w: SHEET.wide, h: SHEET.high },
  };
}
/** Its lower edge `at.up` over the floor, turned by `turn` degrees; `heaped`,
 *  0 to 1, as it comes together there. */
export function towelLetGo(at: Place, turn: number, heaped: number): Thing {
  const art = paintLoose(
    1 + (HEAP.wide - 1) * heaped,
    1 + (HEAP.high - 1) * heaped,
  );
  return (lens) =>
    resting(lens, art, {
      ...{ who: "towel", spot: at, lifted: at.up, turn },
      ...{ shadow: [56, 20], own: at.up ? 0.7 : 0.2, layer: at.up ? 4 : 0 },
    });
}
