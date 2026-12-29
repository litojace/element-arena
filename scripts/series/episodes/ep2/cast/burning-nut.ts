/** Pyranda's chestnut on fire, in the air: its flame streams out behind it. */
import { newCanvas, put, rasterize } from "../../../engine/paint";
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { paintOneNut } from "../../../props/chestnuts";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, standing } from "../kitchen/surfaces";

const UNIT = (ART_IN_RIG / RIG_TALL) * CM,
  DENSE = 12,
  WIDE = 90,
  /** So near the lens it is the one thing to look at. */
  NUT_BIG = 1.3;
/** In cm about the nut, streaming up; `turn` leans it back along its way. */
const FLAME = `
<path d="M-9 4C-14 -3 -12 -11 -9 -17C-8.500 -13 -7 -12 -5.500 -14C-7 -22 -3 -29 2 -36C1.500 -29 5 -26 6 -20C8 -21 9 -23 9 -26C13 -18 14 -6 8.500 4C4 9 -5 9 -9 4Z" fill="#ff7a22" stroke="#6b2416" stroke-width="1" stroke-linejoin="round"/>
<path d="M-6.500 4C-10 -2 -8 -8 -6 -11C-4 -9 -3 -10 -2.500 -12C-3 -18 -1 -22 1.500 -26C1.500 -20 4 -18 5 -13C6.500 -14 7 -15 7.500 -17C9.500 -10 9 -2 6 4Z" fill="#ffc22e"/>
<path d="M-4 3C-6 -2 -4 -6 -2 -9C-1 -7 0 -9 1 -13C4 -8 6 -3 4 3Z" fill="#fff3b4"/>`;
/** What it throws on whatever it flies over. */
const LIGHT = { color: [1.7, 0.95, 0.4], reach: 1.6, power: 0.7 } as const;

export async function paintBurningNut() {
  const nut = await paintOneNut({ smallFoot: true }),
    flame = await rasterize(
      "A burning nut's flame",
      FLAME,
      { x: -16, y: -40, w: 32, h: 52 },
      DENSE,
    );
  /** `aside`: its place in the picture, in cm from `at`, up and to the right. */
  return (at: Place, turn: number, aside = { x: 0, up: 0 }): InRoom => {
    const { canvas, c } = newCanvas(WIDE * DENSE, WIDE * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(WIDE / 2, WIDE / 2);
    c.rotate((turn * Math.PI) / 180);
    // (The flame is behind it, and starts at its back: the nut is whole.)
    c.save();
    c.translate(0, -NUT_BIG * 3);
    put(c, flame);
    c.restore();
    c.scale(UNIT * NUT_BIG, UNIT * NUT_BIG);
    put(c, nut);
    const art = {
      ...{ canvas, x: aside.x - WIDE / 2, y: -aside.up - WIDE / 2 },
      ...{ w: WIDE, h: WIDE },
    };
    return {
      ...{ at, shadow: [0, 0] },
      lights: [
        {
          at: { ...at, up: at.up + aside.up / CM },
          ...{ ...LIGHT, color: [...LIGHT.color] },
        },
      ],
      surfaces: (lens) => [{ ...standing(lens, art, at), own: 0.95 }],
    };
  };
}
