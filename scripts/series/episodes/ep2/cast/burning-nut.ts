/** Pyranda's chestnut on fire, in its paw and in the air: the game's fire of
 *  coals, which rises, lags behind each swing, and streams back along the way
 *  it flies. */
import { airShadow } from "../kitchen/air-shadow";
import { newCanvas, put } from "../../../engine/paint";
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { ease, mix } from "../../../engine/time";
import { paintOneNut } from "../../../props/chestnuts";
import { breathes } from "../../../props/fire/flames";
import { paintFireTrail, type TrailLook } from "../kitchen/fire-trail";
import { lands, type Lens, type Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, standing, type Surface } from "../kitchen/surfaces";
import { theFire } from "../the-fire";
import type { HeldBy } from "./paw-in-fire";

const UNIT = (ART_IN_RIG / RIG_TALL) * CM,
  DENSE = 8,
  WIDE = 230;
/** In cm: the flame that stands round it, and its light. */
const STANDS = { wide: 27, tall: 56 } as const,
  HALO = 62,
  HEART = { off: 9, reach: 24 } as const;
/** Where it catches: on the shell's side, in cm from the nut's middle, and as
 *  a turn from straight up. From there the flame grows round the nut. */
const CATCHES_ON = { off: 8, turn: 75, edge: 4 } as const;
/** A flame that has only begun: its foot is still on that side, in cm. */
const footOf = (caught: number) => {
  // (So thin a flame has its foot at the shell's edge, not off it.)
  const off = Math.min(
      CATCHES_ON.off * (1 - caught) ** 1.5,
      CATCHES_ON.edge + (STANDS.wide / 2) * caught,
    ),
    way = inRadians(CATCHES_ON.turn);
  return { x: off * Math.sin(way), y: -off * Math.cos(way) };
};
/** Thrown, the flame it had in the paw streams behind it, drawn out so many
 *  times as long over so many seconds. */
const DRAWN_OUT = { by: 1.5, over: 0.2 } as const;
/** In cm, on what it flies over. */
const SHADOW = [24, 17] as const;
/** Seconds in the air until that is as dark as any. */
const SHADOW_PARTS = 0.15;
/** What it throws on whatever it flies over. */
const LIGHT = { color: [1.7, 0.95, 0.4], reach: 2.4, power: 0.85 } as const;

/** The part of the trail that hides the nut: so much nearer than it, in units,
 *  and how thick it is there. */
const OVER_IT = { nearer: 0.22, much: 0.28 } as const;
/** The trail as a picture that stands at the nut's place. */
function trailArt(lens: Lens, at: Place, look: TrailLook) {
  const made = paintFireTrail(lens, look);
  if (!made) return [];
  const { canvas, patch } = made,
    { x, y, size } = lands(lens, at),
    cm = CM / size;
  return [
    {
      ...{ canvas, x: (patch.left - x) * cm, y: (patch.top - y) * cm },
      ...{ w: patch.wide * cm, h: patch.tall * cm },
    },
  ];
}
/** On what is right under it: the paler, the higher it flies. */
function shadowOf(at: Place, { flies }: Burning): InRoom["throws"] {
  if (!flies) return undefined;
  const only = flies.overThem ? "floor" : undefined,
    falls = airShadow(at, SHADOW, undefined, undefined, only),
    // (It parts from the thrower's own shadow: no spot is there at once.)
    opaque = ease(flies.since, 0, SHADOW_PARTS);
  return falls && ((lens) => falls(lens).map((it) => ({ ...it, opaque })));
}
/** Where it came from in the picture, as a turn from straight up. */
function backAt(lens: Lens, at: Place, { flies }: Burning) {
  if (!flies) return 0;
  const [now, then] = [at, flies.was(0.03)].map((it) => lands(lens, it));
  return Math.atan2(then.x - now.x, now.y - then.y);
}
function thinned<T extends { canvas: HTMLCanvasElement }>(
  art: T,
  much: number,
) {
  const { canvas, c } = newCanvas(art.canvas.width, art.canvas.height);
  c.globalAlpha = much;
  c.drawImage(art.canvas, 0, 0);
  return { ...art, canvas };
}

/** How the nut burns at a moment. */
export interface Burning {
  /** In seconds: what the flame lives by. */
  t: number;
  /** Held: the flame leans so far to the right, in degrees. */
  leans?: number;
  /** From not lit, 0, to a whole flame, 1. */
  caught?: number;
  /** In the air: where it was so long ago, and since when it flies. */
  flies?: Pick<TrailLook, "was" | "since"> & {
    /** Over their heads: none of its shadow gets to what they stand on. */
    overThem?: boolean;
    /** Just thrown, and soon out of the picture: the flame it had in the paw
     *  goes with it, and no other is lit. (Handed over to the fire a longer
     *  flight leaves behind, it shrank for one picture to half its size.) */
    asHeld?: boolean;
  };
  /** The nut itself has turned so far, in degrees. */
  rolls?: number;
  /** The paw under it, before the flame. */
  heldBy?: HeldBy;
  /** Only the light in the air round it, or all but that: where somebody stands
   *  between the two. */
  only?: "glow" | "fire";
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
  function sheet() {
    const { canvas, c } = newCanvas(WIDE * DENSE, WIDE * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(WIDE / 2, WIDE / 2);
    return { canvas, c };
  }
  /** Behind all its fire: the light in the air round it. */
  function paintHalo({ t, caught = 1 }: Burning) {
    const { canvas, c } = sheet();
    shine(
      c,
      footOf(caught),
      HALO * mix(0.4, 1, caught),
      "255,176,76",
      0.8 * caught * breathes(t),
    );
    return canvas;
  }
  function paint(burns: Burning, back: number) {
    const { t, leans = 0, caught = 1, flies, rolls = 0 } = burns,
      { canvas, c } = sheet();
    const streams = !!flies && !flies.asHeld,
      way = flies ? back : inRadians(leans),
      long = flies
        ? mix(1, DRAWN_OUT.by, ease(flies.since, 0, DRAWN_OUT.over))
        : 1;
    if (!streams)
      coals.tail(c, {
        ...{ ...footOf(caught), t, turn: way },
        ...{ wide: STANDS.wide * caught, tall: STANDS.tall * caught * long },
      });
    // White-hot round the nut: light over the flame, so its edge melts there.
    const off = streams ? 0 : HEART.off,
      foot = footOf(caught),
      hot = {
        x: foot.x + off * caught * Math.sin(way),
        y: foot.y - off * caught * Math.cos(way),
      };
    shine(
      c,
      hot,
      HEART.reach * mix(0.35, 1, caught),
      "255,232,160",
      0.8 * Math.sqrt(caught) * breathes(t, 3),
    );
    burns.heldBy?.(c);
    c.rotate(inRadians(rolls));
    // (As large as it is in the bag, in the air too.)
    c.scale(UNIT, UNIT);
    put(c, nut);
    return canvas;
  }
  /** `aside`: its place in the picture, in cm from `at`, up and to the right. */
  return (at: Place, burns: Burning, aside = { x: 0, up: 0 }): InRoom => ({
    ...{ at, shadow: [0, 0], whose: "burningNut" },
    throws: burns.only === "glow" ? undefined : shadowOf(at, burns),
    lights:
      burns.only === "glow"
        ? []
        : [
            {
              at: { ...at, up: at.up + aside.up / CM },
              ...{ ...LIGHT, color: [...LIGHT.color] },
              power: LIGHT.power * (burns.caught ?? 1) * breathes(burns.t),
            },
          ],
    surfaces: (lens) => {
      const square = {
          ...{ x: aside.x - WIDE / 2, y: -aside.up - WIDE / 2 },
          ...{ w: WIDE, h: WIDE },
        },
        placed = (
          art: Parameters<typeof standing>[1],
          { own = 0.95, burns = "fire" }: Pick<Surface, "own" | "burns"> = {},
        ): Surface => ({ ...standing(lens, art, at), own, burns }),
        glow = () =>
          placed({ canvas: paintHalo(burns), ...square }, { burns: "glow" });
      if (burns.only === "glow") return [glow()];
      const nut = { canvas: paint(burns, backAt(lens, at, burns)), ...square },
        trail = (nearer?: number) =>
          burns.flies && !burns.flies.asHeld
            ? trailArt(lens, at, { ...burns.flies, t: burns.t, nearer })
            : [];
      // (What comes toward us from it lies over it, and it glows through.)
      return [
        ...(burns.only === "fire" ? [] : [glow()]),
        ...trail().map((art) => placed(art, { own: 0.97 })),
        placed(nut),
        ...trail(OVER_IT.nearer).map((art) =>
          placed(thinned(art, OVER_IT.much), { own: 0.97 }),
        ),
      ];
    },
  });
}
