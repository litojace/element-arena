import { smoothstep } from "../animation/fade-curves";
import { flamesTogether } from "../fire/burning";
import type { FireTones } from "../fire/tones";
import { fireWound } from "../fire/wound";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import type { Pt } from "./solids";

/**
 * A tornado of fire: a funnel that flares into its foot, narrow at its waist
 * and wide above, of the painted fire every skill burns with, wound up round
 * it (fire/wound.ts), and flames that lick up round its foot.
 */
export interface TornadoShape {
  /** Half its width at the waist, far up, and where it stands on the floor,
   * as shares of the radius it burns. */
  waist: number;
  crown: number;
  foot: number;
  /** How high its waist is, and where it is as wide as it gets (px). */
  waistAt: number;
  crownAt: number;
  /** How often it turns (a second). */
  spin: number;
}
/** Sunfire Pillar's: broad and heavy. */
export const HEAVY: TornadoShape = {
  ...{ waist: 0.32, crown: 1.05, foot: 0.56, waistAt: 70, crownAt: 430 },
  spin: 1.25,
};

export interface Tornado {
  shape: TornadoShape;
  /** Where its foot is, the radius it burns there, and the top of the picture. */
  x: number;
  foot: number;
  r: number;
  top: number;
  /** Where its foot was so many seconds ago: what is higher up lags behind. */
  before: (seconds: number) => Pt;
  /** How high its end hangs over the floor (px): 0 and it stands there. */
  tip: number;
  /** How much its end is drawn out to a point: 1 in the air, 0 on the floor. */
  pointed: number;
  /** How much of its width it has. */
  wide?: number;
  time: number;
  tones: FireTones;
  alpha?: number;
  depth: number;
  seed: number;
  /** What winds round it. It takes the place of the stones, as far as it is
   * there (0 to 1): else neither could be read. */
  winds?: {
    there: number;
    draw: (f: Funnel, half: "behind" | "before") => void;
  };
}

/** How flat a ring round it looks from where one sees it. */
const TILT = 0.3;
/** How far behind its foot it is, for each px up (s), and at most. */
const LAGS = { each: 0.0011, most: 0.42 };
/** Its end, off the floor, is drawn out to a point this long (px). */
const POINT = 150;

/** The funnel as it is this frame: its middle and half its width, by height. */
export class Funnel {
  readonly high: number;
  private readonly now: Pt;
  constructor(readonly t: Tornado) {
    this.high = t.foot - t.top;
    this.now = t.before(0);
  }
  half(h: number) {
    const { shape, r, tip, pointed, wide = 1 } = this.t,
      up = smoothstep(shape.waistAt, shape.crownAt, h),
      flare = Math.exp(-h / 20) * (shape.foot - shape.waist),
      whole = shape.waist + (shape.crown - shape.waist) * up + flare;
    return (
      r * wide * whole * (1 - pointed * (1 - smoothstep(tip, tip + POINT, h)))
    );
  }
  middle(h: number): Pt {
    const { foot, before, time, seed } = this.t,
      then = before(Math.min(LAGS.most, h * LAGS.each)),
      sway = Math.sin(time / 330 - h / 95 + seed) * Math.min(9, h * 0.05);
    // It only leans up and down half as far, or it would tie itself in a knot.
    return { x: then.x + sway, y: foot - h + (then.y - this.now.y) * 0.5 };
  }
  /** The place `a` round it at height h: 0 its right, a quarter on its front. */
  at(h: number, a: number, out = 1): Pt {
    const { x, y } = this.middle(h),
      half = this.half(h) * out;
    return { x: x + Math.cos(a) * half, y: y + Math.sin(a) * half * TILT };
  }
}

/** The way a foot went, to ask where it was a moment ago. */
export class Wake {
  private steps: (Pt & { at: number })[] = [];
  /** It is at (x, y) now, at `at` ms. */
  add({ x, y }: Pt, at: number) {
    this.steps.push({ x, y, at });
    while (this.steps.length > 2 && at - this.steps[1].at > LAGS.most * 1000)
      this.steps.shift();
  }
  before(seconds: number): Pt {
    const { steps } = this,
      last = steps.length - 1,
      at = steps[last].at - seconds * 1000;
    let i = last;
    while (i > 0 && steps[i - 1].at > at) i--;
    if (!i) return steps[0];
    const a = steps[i - 1],
      b = steps[i],
      k = Math.min(1, (at - a.at) / Math.max(1, b.at - a.at));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }
}

/** Burning stones it carries round, on its near or its far side. */
function stones(
  g: G,
  f: Funnel,
  near: boolean,
  alpha: number,
  /** 0 in a crowd: only every other one is left. */
  alone: number,
) {
  const { time, shape, tones, tip, r } = f.t;
  for (let i = 0; i < 4; i++) {
    const shown = alpha * (i % 2 ? alone : 1);
    if (shown <= 0) continue;
    const a = (i * TAU * 3) / 8 - (time / 1000) * shape.spin * TAU * 0.6,
      h = 80 + 62 * i + 10 * Math.sin(time / 300 + i);
    if (Math.sin(a) > 0 !== near || h < tip + POINT * 0.6 || h > f.high)
      continue;
    const p = f.at(h, a, 1.16 + 0.1 * hash(i)),
      size = (r / 90) * (8 + 5 * hash(i + 2)) * (near ? 1.1 : 0.85),
      turn = time / 190 + i,
      rock = (grow: number, down = 0) =>
        Array.from({ length: 6 }, (_, n) => {
          const far = size * (0.6 + 0.6 * hash(i * 7 + n)) + grow,
            way = turn + (n * TAU) / 6;
          return {
            x: p.x + Math.cos(way) * far,
            y: p.y + Math.sin(way) * far + down,
          };
        });
    g.fillStyle(tones.ink, shown).fillPoints(rock(2.5), true);
    // Red-hot below, its crust lit from above.
    g.fillStyle(tones.body, shown).fillPoints(rock(0), true);
    g.fillStyle(0x3a221a, shown).fillPoints(rock(-1, -2.5), true);
    g.fillStyle(0x7a5040, shown).fillPoints(rock(-size * 0.45, -4), true);
  }
}

/** How crowded it is with tornadoes, 0 to 1, by the scene's effects. */
const crowds = new WeakMap<Fx, { at: number; now: number; crowded: number }>();
/** How much slimmer each is in a crowd (a share of its width). */
const SLIMMER = 0.27;
/** How long one takes to make room for another (s). */
const MAKES_ROOM = 0.25;
/**
 * Counts this one in: 1 where others stand too, and two of them in full would
 * cost a phone its frame rate. It eases over, so nothing blinks out.
 */
function crowdedWith(fx: Fx) {
  let crowd = crowds.get(fx);
  if (!crowd) crowds.set(fx, (crowd = { at: fx.time, now: 0, crowded: 0 }));
  if (crowd.at !== fx.time) {
    const step = (fx.time - crowd.at) / 1000 / MAKES_ROOM,
      // Long after the last one, it starts over.
      many = step < 1 ? crowd.now : 0;
    crowd.crowded = Math.min(
      1,
      Math.max(0, crowd.crowded + (many > 1 ? step : -step)),
    );
    Object.assign(crowd, { at: fx.time, now: 0 });
  }
  crowd.now++;
  return crowd.crowded;
}

/** Flames that lick up round its foot where it stands, near side of it: where
 * (radians, a quarter is its front), and how wide and tall (shares of its
 * foot's half). */
const FOOT_FLAMES = [
  { a: 0.08, wide: 0.62, tall: 0.8 },
  { a: 0.42, wide: 0.6, tall: 0.7 },
  { a: 0.2, wide: 0.8, tall: 0.62 },
  { a: 0.31, wide: 0.75, tall: 0.55 },
];
function footFlames(fx: Fx, f: Funnel, alpha: number) {
  const { time, tones, seed, depth } = f.t,
    half = f.half(0);
  flamesTogether(
    fx,
    FOOT_FLAMES.map(({ a, wide, tall }, i) => ({
      ...f.at(0, a * TAU, 0.86),
      ...{ wide: wide * half, tall: tall * half, seed: seed + i * 3 },
      ...{ time, tones, alpha, depth: depth + ON_FOOT },
    })),
    ON_FOOT / 2,
  );
}
/** Over the funnel, under what winds round before it. */
const ON_FOOT = 2e-9;

/** Draws it. What stands behind it is hidden: `depth` says who does. `behind`
 * and `before` are the layers under and over it. */
export function fireTornado(fx: Fx, behind: G, before: G, t: Tornado) {
  const crowded = crowdedWith(fx),
    alone = 1 - crowded,
    f = new Funnel({ ...t, wide: (t.wide ?? 1) * (1 - SLIMMER * crowded) }),
    { time, seed, tones, alpha = 1, depth } = t,
    tip = Math.max(0, t.tip);
  if (alpha <= 0.01 || f.high - tip < 20) return;
  const room = alpha * (1 - (t.winds?.there ?? 0));
  if (fx.lavish) stones(behind, f, false, room, alone);
  t.winds?.draw(f, "behind");
  fireWound(fx, {
    ...{ low: tip, high: f.high, time, seed, tones, alpha, depth },
    middle: (h) => f.middle(h),
    half: (h) => f.half(h),
  });
  if (tip <= 0 && t.pointed < 1) footFlames(fx, f, alpha * (1 - t.pointed));
  if (fx.lavish) stones(before, f, true, room, alone);
  t.winds?.draw(f, "before");
}
