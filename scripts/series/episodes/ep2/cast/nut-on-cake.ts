/** The chestnut on the small cake, one bite of it gone: pressed into the icing, which has swelled up
 *  round its foot. */
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { newCanvas, put, rasterize } from "../../../engine/paint";
import { mix } from "../../../engine/time";
import { paintOneNut } from "../../../props/chestnuts";
import { BARE_CAKE, BENCH } from "../kitchen-map";
import type { Lens, Place } from "../kitchen/lens";
import type { Aside } from "./paw-onto";
import type { Pen } from "../kitchen/materials";
import type { InRoom } from "../kitchen/room";
import { CM, standing } from "../kitchen/surfaces";

/** One of the nut's units in cm, and its foot below its middle in its units. */
const UNIT = (ART_IN_RIG / RIG_TALL) * CM,
  FOOT = 7;
/** Its picture, in cm round where it is pressed in. */
const ART = { x: -16, y: -16, w: 32, h: 34 } as const,
  DENSE = 12;
/** Where it lands: the middle of the cake's top as it is drawn, whose foot is
 *  what stands on the bench. */
export const ON_THE_ICING: Place = {
  ...{ x: BARE_CAKE.x, y: BARE_CAKE.y },
  up: BENCH.tall + BARE_CAKE.tall - 0.012,
};
/** How deep it goes in, in cm. */
const DEEP = 2.1;
/** Its middle over its foot, in meters. */
export const MIDDLE_UP = (FOOT * UNIT) / CM;
/** In a paw, from so many meters off it throws its shade on the icing. */
const SHADE_FROM = 0.16;
const lipArt = `
<path d="M-6.300 -.5C-6.500 1.500 -3 2.900 .2 2.800C3.500 2.800 6.500 1.500 6.200 -.4C5.600 -1.500 4.900 -.8 4.300 0C2.800 1.300 -2.700 1.400 -4.300 -.1C-4.900 -.9 -5.800 -1.500 -6.300 -.5Z" fill="#fffaf0" stroke="#8f7466" stroke-width=".45" stroke-linejoin="round"/>
<path d="M-5 1.200C-2.500 2.500 2.600 2.500 5 1.100" fill="none" stroke="#dccabd" stroke-width=".55" stroke-linecap="round"/>`;
/** Where a spoon went in, at the front of the rim: the icing torn round it,
 *  the sponge in the hollow, darker the deeper, and a crumb on the plate. */
const holeArt = `
<path d="M5.200 3.900C6.600 2.300 10.800 1.800 12.900 2.300C13.500 4.500 13.300 8.400 11.800 9.900C9.900 11.500 6.900 10.700 5.900 8.700C5.200 7.200 4.700 5.200 5.200 3.900Z" fill="#c98a4e" stroke="#8f7466" stroke-width=".5" stroke-linejoin="round"/>
<path d="M6 5.300C7.400 3.800 10.900 3.300 12.700 3.700C12.900 5.600 12.600 7.400 11.700 8.300C9.900 8 7.300 7.900 6.300 8C5.900 7 5.800 6 6 5.300Z" fill="#e8b871"/>
<path d="M7.300 5.600h.1M9.200 4.900h.1M8.400 7h.1M10.600 6.400h.1M11.600 5.100h.1" stroke="#b67d42" stroke-width=".8" stroke-linecap="round"/>
<path d="M4.900 4.100C5.800 2.200 8.600 1.200 10.600 1.200C12 1.200 13.300 1.600 13.200 2.700C13 3.700 11.800 2.900 10.900 3.200C9.900 3.500 9.500 3 8.500 3.500C7.500 4 7.100 4.300 6.500 5.400C6 6.200 4.500 5.100 4.900 4.100Z" fill="#fffaf0" stroke="#8f7466" stroke-width=".45" stroke-linejoin="round"/>
<path d="M12.600 15.200C13 14.300 14.300 14.400 14.500 15.200C14.600 16 13 16.300 12.600 15.200Z" fill="#e8b871" stroke="#8f7466" stroke-width=".4"/>`;

export async function paintNutOnCake() {
  const nut = await paintOneNut({ bitten: true }),
    lip = await rasterize("the icing round the nut", lipArt, ART, DENSE),
    hole = await rasterize("where a spoon went in", holeArt, ART, DENSE);
  const nutAt = (c: Pen, up: number) => {
    c.save();
    c.translate(0, up - FOOT * UNIT);
    c.scale(UNIT, UNIT);
    put(c, nut);
    c.restore();
  };
  /** `sunk` of the way in, 0 to 1; `scooped`: Cindrake has had some of it;
   *  `carried`: still in a paw, its foot so far from where it goes in. */
  return (sunk = 1, scooped = false, carried?: Aside): InRoom => {
    const { canvas, c } = newCanvas(ART.w * DENSE, ART.h * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(-ART.x, -ART.y);
    const near = carried
        ? 1 - Math.min(1, Math.hypot(carried.right, carried.up) / SHADE_FROM)
        : 1,
      shade = c.createRadialGradient(0, 0, 1, 0, 0, 8);
    shade.addColorStop(0, "rgba(96,60,84,.6)");
    shade.addColorStop(0.6, "rgba(96,60,84,.32)");
    shade.addColorStop(1, "rgba(96,60,84,0)");
    c.save();
    c.globalAlpha = near;
    c.translate(0.7, 0.8);
    c.scale(1, 0.32);
    c.fillStyle = shade;
    c.fillRect(-9, -9, 18, 18);
    c.restore();
    if (!carried) {
      // What is under the icing isn't seen.
      c.save();
      c.beginPath();
      c.rect(ART.x, ART.y, ART.w, -ART.y);
      c.ellipse(0, 0, 5.6, 1.5, 0, 0, Math.PI);
      c.clip();
      nutAt(c, mix(0, DEEP, sunk));
      c.restore();
    }
    if (scooped) put(c, hole);
    if (!carried && sunk > 0) {
      // (It swells out from under the nut as that goes in.)
      const out = Math.min(1, sunk);
      c.scale(mix(0.8, 1, out), out);
      put(c, lip);
    }
    const inPaw = (lens: Lens, { right, up }: Aside) => {
      const sheet = newCanvas(ART.w * DENSE, ART.h * DENSE);
      sheet.c.scale(DENSE, DENSE);
      sheet.c.translate(-ART.x, -ART.y);
      nutAt(sheet.c, 0);
      return {
        ...standing(
          lens,
          {
            ...{ ...ART, canvas: sheet.canvas },
            ...{ x: ART.x + right * CM, y: ART.y - up * CM },
          },
          ON_THE_ICING,
        ),
        moves: true,
      };
    };
    return {
      ...{ at: ON_THE_ICING, shadow: [0, 0], lights: [] },
      surfaces: (lens) => [
        {
          ...standing(lens, { canvas, ...ART }, ON_THE_ICING),
          moves: true,
        },
        ...(carried ? [inPaw(lens, carried)] : []),
      ],
    };
  };
}
export type NutOnCake = Awaited<ReturnType<typeof paintNutOnCake>>;
