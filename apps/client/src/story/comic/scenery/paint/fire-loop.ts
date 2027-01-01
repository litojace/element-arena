/**
 * A great fire that burns for ever, drawing by drawing, side by side in one
 * picture (`fire-loop`; fire-nodes.ts plays it): broad tongues, red at their
 * edge, gold within, palest at the root. Each sways in a wave that runs from
 * its root to its tip, rises and sinks in its own time, and now and then a
 * lick comes off the top and goes out. Every rhythm fits the loop a whole
 * number of times, so the last drawing runs into the first.
 */
import { FIRE } from "../../backdrops/fire";
import { css, trace, type Ctx, type RGB } from "./brush";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const TAU = Math.PI * 2;
type Pt = [across: number, up: number];
/** A depth's color, at the root and at the tip. */
type Skin = readonly [root: RGB, tip: RGB];

const EDGE: Skin = [
  [255, 138, 58],
  [244, 85, 44],
];
const FLAME: Skin = [
  [255, 196, 70],
  [255, 148, 56],
];
const GOLD: Skin = [
  [255, 244, 92],
  [255, 212, 66],
];
const HEART: Skin = [
  [255, 250, 160],
  [255, 244, 110],
];

/** One tongue, in the fire's own height: 1 is from its root to its tip. */
interface Tongue {
  at: number;
  /** Half its width. */
  wide: number;
  tall: number;
  lean: number;
  bend: number;
  /** How often it sways, and rises, in one loop, and where in them it starts. */
  sways: number;
  rises: number;
  from: number;
}
const tongue = (
  ...[at, wide, tall, lean, bend, sways, rises, from]: number[]
): Tongue => ({ at, wide, tall, lean, bend, sways, rises, from });

/** The fire's depths, far to near. */
const DEPTHS: readonly (readonly [Skin, readonly Tongue[]])[] = [
  [
    EDGE,
    [
      tongue(-0.19, 0.15, 0.72, -0.1, 0.7, 1, 2, 0.1),
      tongue(0.19, 0.145, 0.82, 0.1, -0.7, 1, 1, 0.55),
      tongue(0, 0.205, 0.97, 0.05, 0.7, 1, 1, 0),
      tongue(-0.23, 0.075, 0.44, -0.22, 0.6, 2, 1, 0.35),
      tongue(0.24, 0.07, 0.5, 0.2, -0.6, 2, 2, 0.8),
    ],
  ],
  [
    FLAME,
    [
      tongue(-0.15, 0.12, 0.6, -0.08, 0.7, 1, 2, 0.13),
      tongue(0.16, 0.115, 0.7, 0.08, -0.7, 1, 1, 0.59),
      tongue(0, 0.175, 0.86, 0.05, 0.7, 1, 1, 0.04),
    ],
  ],
  [
    GOLD,
    [
      tongue(-0.11, 0.1, 0.48, -0.06, 0.6, 1, 2, 0.17),
      tongue(0.12, 0.1, 0.56, 0.05, -0.6, 1, 1, 0.63),
      tongue(0.01, 0.145, 0.69, 0.04, 0.6, 1, 2, 0.09),
    ],
  ],
  [
    HEART,
    [
      tongue(-0.04, 0.065, 0.3, -0.04, 0.4, 2, 1, 0.3),
      tongue(0.05, 0.075, 0.41, 0.02, 0.4, 1, 2, 0.75),
    ],
  ],
];

/** Something small that leaves the fire: from where, which way it drifts,
 *  when in the loop, and how large. */
interface Loose {
  at: number;
  drift: number;
  when: number;
  size: number;
}
const LICKS: readonly Loose[] = [
  { at: 0.08, drift: 0.16, when: 0.3, size: 0.05 },
  { at: -0.24, drift: -0.1, when: 0.82, size: 0.036 },
];
const SPARKS: readonly Loose[] = [
  { at: 0.1, drift: 0.14, when: 0.05, size: 0.011 },
  { at: -0.16, drift: -0.1, when: 0.3, size: 0.013 },
  { at: 0.02, drift: -0.08, when: 0.55, size: 0.009 },
  { at: -0.04, drift: 0.1, when: 0.78, size: 0.011 },
  { at: 0.2, drift: 0.06, when: 0.65, size: 0.008 },
];
/** How long a lick lasts, in loops. */
const LICK_LASTS = 0.55;
/** How much narrower than tall the fire is. */
const NARROW = 0.4;

/** How tall a tongue stands at `t` (0 to 1) of the loop. */
const heightOf = ({ tall, rises, from }: Tongue, t: number) =>
  tall * (1 + 0.13 * Math.sin(TAU * (rises * t + from)));

/** A tongue's outline at `t` of the loop. */
function outline(tongue: Tongue, t: number): Pt[] {
  const { at, wide, lean, bend, sways, from } = tongue;
  const high = heightOf(tongue, t);
  const left: Pt[] = [],
    right: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const middle =
      at +
      lean * u ** 1.4 * high +
      bend * wide * (1.5 * Math.sin(u * Math.PI * 1.7) - 0.9 * u * u) +
      0.085 * u ** 1.3 * Math.sin(TAU * (0.85 * u - sways * t + from));
    // (A waist runs up it with its sway.)
    const half =
      wide *
      Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * u ** 0.62)) ** 1.1 *
      (1 - 0.25 * u) *
      (1 + 0.3 * u * Math.sin(TAU * (1.1 * u - sways * t + from + 0.3)));
    left.push([middle - half, high * u]);
    right.push([middle + half, high * u]);
  }
  return [...left, ...right.reverse()];
}

/** A small leaf of fire, pointed above, its middle at (x, y). */
function leaf(x: number, y: number, half: number, tall: number, lean: number) {
  const side = (e: -1 | 1) =>
    Array.from({ length: 15 }, (_, i): Pt => {
      const v = i / 14 - 0.5;
      const w = Math.sin(Math.PI * (v + 0.5) ** 0.75);
      return [x + lean * v * tall + e * half * w, y + v * tall];
    });
  return [...side(-1), ...side(1).reverse()];
}

/** Fills a shape of the fire, its color going from root to tip between two
 *  heights. */
function fill(
  c: Ctx,
  points: readonly Pt[],
  [root, tip]: Skin,
  [low, high]: readonly [number, number],
  shows = 1,
) {
  const { tall } = FIRE;
  const color = c.createLinearGradient(0, -low * tall, 0, -high * tall);
  color.addColorStop(0, css(root, shows));
  color.addColorStop(1, css(tip, shows));
  c.fillStyle = color;
  trace(
    c,
    points.map(([x, up]) => [x * NARROW * tall, -up * tall] as const),
  );
  c.fill();
}

/** How far along its way a loose thing is at `t`; at 1 and past it, gone. */
const along = ({ when }: Loose, t: number, lasts = 1) =>
  ((((t - when) % 1) + 1) % 1) / lasts;

/** The fire at `t` of its loop, its root's middle at the origin. */
function fire(c: Ctx, t: number) {
  for (const lick of LICKS) {
    const v = along(lick, t, LICK_LASTS);
    if (v >= 1) continue;
    const y = 0.82 + 0.26 * v;
    fill(
      c,
      leaf(
        lick.at + lick.drift * v,
        y,
        lick.size * 1.1 * (1 - 0.6 * v),
        lick.size * 2.6 * (1 - 0.45 * v),
        lick.drift,
      ),
      EDGE,
      [y - 0.1, y + 0.1],
      Math.sin(Math.PI * Math.min(1, 0.15 + v)) ** 0.7,
    );
  }
  for (const [skin, tongues] of DEPTHS)
    for (const one of tongues) {
      const high = heightOf(one, t);
      fill(c, outline(one, t), skin, [0.25 * high, high]);
    }
  for (const spark of SPARKS) {
    const v = along(spark, t);
    const x =
      spark.at +
      spark.drift * v +
      0.03 * Math.sin(TAU * (v * 1.5 + spark.when));
    const y = 0.62 + 0.55 * v;
    fill(
      c,
      leaf(x, y, spark.size * 1.4, spark.size * 3.4, 0),
      [FLAME[0], EDGE[0]],
      [y - 0.02, y + 0.02],
      Math.sin(Math.PI * v) ** 0.6,
    );
  }
}

/** Its root fades into the coals it stands among. */
function rooted(c: Ctx) {
  const fade = c.createLinearGradient(0, FIRE.root - 9, 0, FIRE.root + 1);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "#000");
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = fade;
  c.fillRect(0, FIRE.root - 9, FIRE.w * FIRE.drawings, FIRE.h);
  c.globalCompositeOperation = "source-over";
}

const LOOP: ScenePicture = {
  w: FIRE.w * FIRE.drawings,
  h: FIRE.h,
  scale: DEN_SCALE,
  paint(c) {
    for (let i = 0; i < FIRE.drawings; i++) {
      c.save();
      // (Each keeps to its own room: nothing of it shows beside the next.)
      c.beginPath();
      c.rect(i * FIRE.w, 0, FIRE.w, FIRE.h);
      c.clip();
      c.translate((i + 0.5) * FIRE.w, FIRE.root);
      fire(c, i / FIRE.drawings);
      c.restore();
    }
    rooted(c);
  },
};

export const FIRE_LOOP_SET = {
  id: "fire-loop",
  pictures: { "fire-loop": LOOP },
} satisfies ScenerySet;
