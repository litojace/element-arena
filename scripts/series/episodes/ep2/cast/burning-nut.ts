/** Pyranda's chestnut on fire, in its paw and in the air: the flame lives, and
 *  lights what it passes. */
import { newCanvas, put } from "../../../engine/paint";
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { mix } from "../../../engine/time";
import { paintOneNut } from "../../../props/chestnuts";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, standing } from "../kitchen/surfaces";
import { drawNutFlame, flameShines, type Air } from "./nut-flame";

const UNIT = (ART_IN_RIG / RIG_TALL) * CM,
  DENSE = 10,
  WIDE = 140,
  /** So near the lens it is the one thing to look at. */
  NUT_BIG = 1.3;
/** What it throws on whatever it flies over. */
const LIGHT = { color: [1.7, 0.95, 0.4], reach: 2.4, power: 0.85 } as const;

/** In a paw it is this much of its size in flight: one and a half nuts high. */
const IN_THE_PAW = 0.62;
/** And the nut itself, which comes no nearer to us there. */
const NUT_IN_THE_PAW = 0.82;
/** How the nut burns at a moment. */
export interface Burning extends Partial<Air> {
  /** In seconds: what the flame lives by. */
  t: number;
  /** The flame leans so far to the right, in degrees. */
  turn: number;
  /** From not lit, 0, to a whole flame, 1. */
  caught?: number;
}
export async function paintBurningNut() {
  const nut = await paintOneNut({ smallFoot: true });
  /** `aside`: its place in the picture, in cm from `at`, up and to the right. */
  return (
    at: Place,
    { t, turn, caught = 1, fast = 0, bends = 0 }: Burning,
    aside = { x: 0, up: 0 },
  ): InRoom => {
    const { canvas, c } = newCanvas(WIDE * DENSE, WIDE * DENSE),
      tall = caught * (IN_THE_PAW + (1 - IN_THE_PAW) * fast);
    c.scale(DENSE, DENSE);
    c.translate(WIDE / 2, WIDE / 2);
    c.rotate((turn * Math.PI) / 180);
    // (The flame is round its back: the nut itself is seen whole.)
    if (tall) {
      c.save();
      c.scale(tall, tall);
      drawNutFlame(c, t, { fast, bends });
      c.restore();
    }
    const big = UNIT * NUT_BIG * mix(NUT_IN_THE_PAW, 1, fast);
    c.scale(big, big);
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
          power: LIGHT.power * caught * flameShines(t),
        },
      ],
      surfaces: (lens) => [{ ...standing(lens, art, at), own: 0.95 }],
    };
  };
}
