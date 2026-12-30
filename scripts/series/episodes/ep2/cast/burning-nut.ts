/** Pyranda's chestnut on fire, in its paw and in the air: the game's fire of
 *  coals, which rises, lags behind each swing, and streams back along the way
 *  it flies. */
import { newCanvas, put } from "../../../engine/paint";
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { mix } from "../../../engine/time";
import { paintOneNut } from "../../../props/chestnuts";
import { breathes } from "../../../props/fire/flames";
import { lands, type Lens, type Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, standing } from "../kitchen/surfaces";
import { theFire } from "../the-fire";

const UNIT = (ART_IN_RIG / RIG_TALL) * CM,
  DENSE = 8,
  WIDE = 230,
  /** So near the lens it is the one thing to look at; in the paw, less. */
  NUT_BIG = { held: 1.07, flies: 1.3 } as const;
/** In cm: the flame that stands round it, and the trail of a flying one. */
const STANDS = { wide: 27, tall: 56 } as const,
  STREAMS = { wide: 31, long: 92 } as const,
  HALO = 62,
  HEART = { off: 9, reach: 24 } as const;
/** What it throws on whatever it flies over. */
const LIGHT = { color: [1.7, 0.95, 0.4], reach: 2.4, power: 0.85 } as const;

/** How the nut burns at a moment. */
export interface Burning {
  /** In seconds: what the flame lives by. */
  t: number;
  /** Held: the flame leans so far to the right, in degrees. */
  leans?: number;
  /** From not lit, 0, to a whole flame, 1. */
  caught?: number;
  /** In the air: where it was a moment before, and since when it flies. */
  flies?: { before: Place; since: number };
  /** The nut itself has turned so far, in degrees. */
  rolls?: number;
}
/** Where the flame of one that flies points in the picture, from up. */
function streamsTo(lens: Lens, at: Place, before: Place) {
  const now = lands(lens, at),
    then = lands(lens, before);
  return Math.atan2(then.x - now.x, now.y - then.y);
}
/** Light that is added to what is there. */
function shine(
  c: CanvasRenderingContext2D,
  { x, y }: { x: number; y: number },
  reach: number,
  color: string,
  power: number,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, reach);
  g.addColorStop(0, `rgba(${color},${Math.min(1, power)})`);
  g.addColorStop(0.4, `rgba(${color},${Math.min(1, power) * 0.4})`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.fillRect(x - reach, y - reach, 2 * reach, 2 * reach);
  c.restore();
}
const inRadians = (deg: number) => (deg * Math.PI) / 180;

export async function paintBurningNut() {
  const nut = await paintOneNut({ smallFoot: true }),
    { coals } = await theFire();
  function paint(lens: Lens, at: Place, burns: Burning) {
    const { t, leans = 0, caught = 1, flies, rolls = 0 } = burns,
      { canvas, c } = newCanvas(WIDE * DENSE, WIDE * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(WIDE / 2, WIDE / 2);
    shine(c, { x: 0, y: 0 }, HALO, "255,176,76", 0.8 * caught * breathes(t));
    if (flies) {
      const drawn = Math.min(1, 0.45 + flies.since / 0.16);
      coals.tail(c, {
        ...{ x: 0, y: 0, t, wide: STREAMS.wide, tall: STREAMS.long * drawn },
        turn: streamsTo(lens, at, flies.before),
      });
    } else
      // (Round under the nut, and up from there: what flies off is the same.)
      coals.tail(c, {
        ...{ x: 0, y: 0, t, turn: inRadians(leans) },
        ...{ wide: STANDS.wide * caught, tall: STANDS.tall * caught },
      });
    // White-hot round the nut: light over the flame, so its edge melts there.
    const way = flies ? streamsTo(lens, at, flies.before) : inRadians(leans),
      hot = { x: HEART.off * Math.sin(way), y: -HEART.off * Math.cos(way) };
    shine(c, hot, HEART.reach, "255,232,160", 0.8 * caught * breathes(t, 3));
    c.rotate(inRadians(rolls));
    const big =
      UNIT *
      mix(NUT_BIG.held, NUT_BIG.flies, Math.min(1, (flies?.since ?? 0) / 0.3));
    c.scale(big, big);
    put(c, nut);
    return canvas;
  }
  /** `aside`: its place in the picture, in cm from `at`, up and to the right. */
  return (at: Place, burns: Burning, aside = { x: 0, up: 0 }): InRoom => ({
    ...{ at, shadow: [0, 0] },
    lights: [
      {
        at: { ...at, up: at.up + aside.up / CM },
        ...{ ...LIGHT, color: [...LIGHT.color] },
        power: LIGHT.power * (burns.caught ?? 1) * breathes(burns.t),
      },
    ],
    surfaces: (lens) => [
      {
        ...standing(
          lens,
          {
            canvas: paint(lens, at, burns),
            ...{ x: aside.x - WIDE / 2, y: -aside.up - WIDE / 2 },
            ...{ w: WIDE, h: WIDE },
          },
          at,
        ),
        own: 0.95,
      },
    ],
  });
}
