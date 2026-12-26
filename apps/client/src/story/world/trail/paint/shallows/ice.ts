/**
 * Glacelle's ice on the trail: the comic's flat-topped boulder with the
 * wave's splinters standing frozen behind it and chips fallen before it.
 */
import {
  castShade,
  css,
  ink,
  mix,
  pen,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import type { Stand } from "../stand";

type P = readonly [number, number];

/** A splinter: its foot from the pile's middle, `w` wide, `h` tall, leaning. */
interface Shard {
  dx: number;
  up: number;
  w: number;
  h: number;
  lean: number;
}
/**
 * Grown together, highest to the west and stepping down from there: two tall
 * ones apart, over the round boulder, are a rabbit's ears.
 */
const BEHIND: readonly Shard[] = [
  { dx: 37, up: 14, w: 17, h: 32, lean: 9 },
  { dx: -33, up: 15, w: 19, h: 47, lean: -10 },
  { dx: 24, up: 17, w: 22, h: 46, lean: 6 },
  { dx: -4, up: 19, w: 26, h: 70, lean: 1 },
  { dx: 11, up: 18, w: 24, h: 57, lean: 4 },
  { dx: -20, up: 17, w: 27, h: 84, lean: -5 },
];
const BEFORE: readonly Shard[] = [
  { dx: -38, up: 3, w: 10, h: 10, lean: -2 },
  { dx: 41, up: 6, w: 15, h: 20, lean: 4 },
  { dx: 30, up: 1, w: 9, h: 9, lean: 2 },
];

/** One splinter, cut to a point: lit on its left, deep blue on its right. */
function shard(c: Ctx, s: Stand, { dx, up, w, h, lean }: Shard) {
  const at = (u: number, v: number): P => [
    s.x + (dx + u * w + lean * v) * s.k,
    s.y - (up + v * h) * s.k,
  ];
  const tip = at(0.06, 1),
    ridge = at(-0.08, -0.03);
  const left = [at(-0.5, 0.02), at(-0.44, 0.66), tip, ridge],
    right = [ridge, tip, at(0.46, 0.56), at(0.5, 0.01)];
  const face = (pts: readonly P[], high: string, low: string) => {
    const g = c.createLinearGradient(0, tip[1], 0, s.y - up * s.k);
    g.addColorStop(0, high);
    g.addColorStop(1, low);
    trace(c, pts);
    c.fillStyle = g;
    c.fill();
  };
  // Clearer toward its tip, milky where it stands.
  face(
    left,
    css(SHALLOWS.iceLit),
    css(mix(SHALLOWS.ice, SHALLOWS.iceLit, 0.35)),
  );
  face(
    right,
    css(mix(SHALLOWS.ice, SHALLOWS.iceDeep, 0.35)),
    css(mix(SHALLOWS.ice, SHALLOWS.iceDeep, 0.8)),
  );
  trace(c, [
    at(-0.5, 0.02),
    at(-0.44, 0.66),
    tip,
    at(0.46, 0.56),
    at(0.5, 0.01),
    ridge,
  ]);
  ink(c, 1.7, 0.7);
  // The light caught along its ridge.
  c.beginPath();
  c.moveTo(...at(-0.05, 0.12));
  c.lineTo(...at(0.03, 0.88));
  c.lineWidth = pen(1.6);
  c.strokeStyle = css(SHALLOWS.foam, 0.85);
  c.stroke();
}

/** Cracks and trapped air inside the boulder, the sun on its top's edge. */
function insides(c: Ctx, s: Stand) {
  const at = (dx: number, up: number): P => [s.x + dx * s.k, s.y - up * s.k];
  const line = (pts: readonly P[], wide: number, colour: string) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.lineWidth = pen(wide);
    c.lineCap = "round";
    c.strokeStyle = colour;
    c.stroke();
  };
  const crack = css(SHALLOWS.iceDeep, 0.75),
    glint = css(SHALLOWS.foam, 0.9);
  line([at(-9, 30), at(-5, 23), at(-10, 17), at(-6, 11)], 1.5, crack);
  line([at(-5, 23), at(2, 19)], 1.2, crack);
  line([at(21, 29), at(18, 22), at(23, 15)], 1.5, crack);
  line([at(-21, 40), at(-13, 43), at(14, 42)], 2.4, glint);
  line([at(-30, 27), at(-27, 34)], 2, glint);
  for (const [dx, up, r] of [
    [-20, 22, 1.5],
    [-16, 15, 1],
    [8, 14, 1.3],
    [12, 24, 1],
  ] as const) {
    c.beginPath();
    c.arc(...at(dx, up), r * s.k, 0, Math.PI * 2);
    c.fillStyle = glint;
    c.fill();
  }
}

/** The dark on the pool where the boulder rests on it, falling east. */
function settled(c: Ctx, s: Stand) {
  c.save();
  c.translate(s.x + 4 * s.k, s.y - 6 * s.k);
  c.scale(46 * s.k, 10 * s.k);
  const g = c.createRadialGradient(0, 0, 0.55, 0, 0, 1);
  g.addColorStop(0, css(SHALLOWS.seaDeep, 0.62));
  g.addColorStop(1, css(SHALLOWS.seaDeep, 0));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/** The boulder's foot, darker and wet where it melts onto the pool. */
function wetFoot(c: Ctx, s: Stand) {
  const at = (dx: number, up: number): P => [s.x + dx * s.k, s.y - up * s.k];
  const g = c.createLinearGradient(0, s.y - 15 * s.k, 0, s.y - 3 * s.k);
  g.addColorStop(0, css(SHALLOWS.iceDeep, 0));
  g.addColorStop(1, css(SHALLOWS.iceDeep, 0.75));
  trace(c, [
    at(-34, 15),
    at(34, 15),
    at(32, 6.5),
    at(7, 3.5),
    at(-19, 4),
    at(-33, 8),
  ]);
  c.fillStyle = g;
  c.fill();
}

/** The pile, its foot at the stand; `boulder` draws the comic's. */
export function icePile(c: Ctx, s: Stand, boulder: (c: Ctx, s: Stand) => void) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(
      s.x + 8 * s.k,
      s.y - 12 * s.k,
      50 * s.k,
      9 * s.k,
      0,
      0,
      Math.PI * 2,
    );
    g.fill();
  });
  for (const one of BEHIND) shard(c, s, one);
  settled(c, s);
  boulder(c, { ...s, y: s.y - 6 * s.k });
  insides(c, s);
  wetFoot(c, s);
  for (const one of BEFORE) shard(c, s, one);
}
