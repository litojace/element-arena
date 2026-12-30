/** The chestnut on the small cake, one bite of it gone: pressed into the icing, which has swelled up
 *  round its foot. */
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { newCanvas, put, rasterize } from "../../../engine/paint";
import { mix } from "../../../engine/time";
import { paintOneNut } from "../../../props/chestnuts";
import { BARE_CAKE, BENCH } from "../kitchen-map";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, standing } from "../kitchen/surfaces";

/** One of the nut's units in cm, and its foot below its middle in its units. */
const UNIT = (ART_IN_RIG / RIG_TALL) * CM,
  FOOT = 7;
/** Its picture, in cm round where it is pressed in. */
const ART = { x: -10, y: -16, w: 20, h: 22 } as const,
  DENSE = 12;
/** Where it lands: the middle of the cake's top as it is drawn, whose foot is
 *  what stands on the bench. */
export const ON_THE_ICING: Place = {
  ...{ x: BARE_CAKE.x, y: BARE_CAKE.y },
  up: BENCH.tall + BARE_CAKE.tall - 0.012,
};
/** How deep it goes in, in cm. */
const DEEP = 2.1;
const lipArt = `
<path d="M-6.300 -.5C-6.500 1.500 -3 2.900 .2 2.800C3.500 2.800 6.500 1.500 6.200 -.4C5.600 -1.500 4.900 -.8 4.300 0C2.800 1.300 -2.700 1.400 -4.300 -.1C-4.900 -.9 -5.800 -1.500 -6.300 -.5Z" fill="#fffaf0" stroke="#8f7466" stroke-width=".45" stroke-linejoin="round"/>
<path d="M-5 1.200C-2.500 2.500 2.600 2.500 5 1.100" fill="none" stroke="#dccabd" stroke-width=".55" stroke-linecap="round"/>`;

export async function paintNutOnCake() {
  const nut = await paintOneNut({ bitten: true }),
    lip = await rasterize("the icing round the nut", lipArt, ART, DENSE);
  /** `sunk` of the way in, 0 to 1. */
  return (sunk = 1): InRoom => {
    const { canvas, c } = newCanvas(ART.w * DENSE, ART.h * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(-ART.x, -ART.y);
    const shade = c.createRadialGradient(0, 0, 1, 0, 0, 8);
    shade.addColorStop(0, "rgba(96,60,84,.6)");
    shade.addColorStop(0.6, "rgba(96,60,84,.32)");
    shade.addColorStop(1, "rgba(96,60,84,0)");
    c.save();
    c.translate(0.7, 0.8);
    c.scale(1, 0.32);
    c.fillStyle = shade;
    c.fillRect(-9, -9, 18, 18);
    c.restore();
    // What is under the icing isn't seen.
    c.save();
    c.beginPath();
    c.rect(ART.x, ART.y, ART.w, -ART.y);
    c.ellipse(0, 0, 5.6, 1.5, 0, 0, Math.PI);
    c.clip();
    c.translate(0, mix(0, DEEP, sunk) - FOOT * UNIT);
    c.scale(UNIT, UNIT);
    put(c, nut);
    c.restore();
    c.globalAlpha = sunk;
    put(c, lip);
    return {
      ...{ at: ON_THE_ICING, shadow: [0, 0], lights: [] },
      surfaces: (lens) => [
        {
          ...standing(lens, { canvas, ...ART }, ON_THE_ICING),
          moves: true,
        },
      ],
    };
  };
}
export type NutOnCake = Awaited<ReturnType<typeof paintNutOnCake>>;
