// Tidelotl's mouth, drawn along its line on the head in each view: the wide
// thin smile of the painting, and what it does when it attacks.
import {
  blob,
  inside,
  line,
  linear,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { MOUTH } from "./shape";

interface Shape {
  /** Its half-width (1 the whole smile), and how far off the smile's line at u. */
  half: number;
  line(u: number): number;
  /** Open: how far down the lower lip is at u, and whether teeth show. */
  gape?(u: number): number;
  teeth?: boolean;
  /** Dimples where the smile ends. */
  dimple?: number;
}
const bow = (u: number, p = 0.6) => Math.pow(Math.max(0, 1 - u * u), p);
export const MOUTHS = {
  smile: { half: 1, line: () => 0, dimple: 1 },
  smirk: { half: 0.92, line: (u) => u * 4.5 + 1.5, dimple: 0.8 },
  grin: { half: 0.96, line: () => 1, gape: (u) => 15 * bow(u), dimple: 0.7 },
  o: {
    half: 0.16,
    line: (u) => -10 + 8.5 * bow(u, 0.5),
    gape: (u) => 17 * bow(u, 0.5),
  },
  open: {
    half: 0.5,
    line: (u) => -6 + 9 * bow(u, 0.45),
    gape: (u) => 32 * bow(u, 0.5),
  },
  frown: { half: 0.56, line: (u) => -7 * u * u - 2 },
  wavy: { half: 0.66, line: (u) => Math.sin(u * 10) * 2.6 - 2 },
  // Its anger: the smile turned down, then teeth.
  pout: { half: 0.6, line: (u) => -19 * u * u + 1.5 + Math.sin(u * 4) * 0.8 },
  snarl: {
    half: 0.86,
    line: (u) => -13 * u * u + 3,
    gape: (u) => 17 * bow(u, 0.45),
    teeth: true,
  },
} satisfies Record<string, Shape>;
export type LotlMouth = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as LotlMouth[];

const STEPS = 32;
/** The lip `down` below (or above) its line, at the points this view shows. */
function lip(view: number, half: number, down: (u: number) => number): Pt[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => -1 + (2 * i) / STEPS)
    .map((u) => ({
      u,
      p: onHead(view, u * half * MOUTH.half, MOUTH.y(u * half) + down(u)),
    }))
    .filter(({ p }) => p.facing > 0.02)
    .map(({ p }) => ({ x: p.x, y: p.y }));
}

export function paintMouth(
  ctx: Ctx,
  view: number,
  name: LotlMouth,
  m: Materials,
) {
  const { half, line: lineAt, gape, teeth, dimple }: Shape = MOUTHS[name],
    top = lip(view, half, lineAt);
  if (gape)
    openMouth(
      ctx,
      top,
      lip(view, half, (u) => lineAt(u) - gape(u)),
      !!teeth,
      m,
    );
  else {
    // The lower lip catches the light under the line.
    line(
      ctx,
      through(top.map((p) => ({ x: p.x, y: p.y + 2.6 }))),
      alpha(m.gleam, 0.5),
      2.2,
    );
    pressed(ctx, top, m);
  }
  if (!dimple) return;
  for (const u of [-1, 1]) {
    const p = onHead(view, u * half * MOUTH.half, MOUTH.y(half) + lineAt(u));
    if (p.facing < 0.1) continue;
    const w = 4.6 * p.wide * u;
    line(
      ctx,
      through([
        { x: p.x + w * 0.1, y: p.y - 4.4 },
        { x: p.x + w * 0.9, y: p.y - 1 },
        { x: p.x + w * 0.4, y: p.y + 3 },
      ]),
      alpha(m.mouth, 0.75 * dimple),
      1.9,
    );
  }
}
/** The closed line: thin at its ends, dark wine as in the painting. */
function pressed(ctx: Ctx, at: Pt[], m: Materials) {
  for (let i = 1; i < at.length; i++) {
    const part = new Path2D();
    part.moveTo(at[i - 1].x, at[i - 1].y);
    part.lineTo(at[i].x, at[i].y);
    line(ctx, part, m.mouth, 2 + 1.1 * Math.sin((i / at.length) * Math.PI));
  }
}
function openMouth(
  ctx: Ctx,
  top: Pt[],
  low: Pt[],
  teeth: boolean,
  m: Materials,
) {
  const shape = new Path2D();
  [...top, ...[...low].reverse()].forEach((p, i) =>
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y),
  );
  shape.closePath();
  const y0 = Math.min(...top.map((p) => p.y)),
    y1 = Math.max(...low.map((p) => p.y)),
    middle = low[Math.floor(low.length / 2)],
    wide = Math.abs(low[low.length - 1].x - low[0].x);
  ctx.fillStyle = linear(ctx, { x: 0, y: y0 }, { x: 0, y: y1 }, [
    [0, alpha(m.dark, 1)],
    [0.45, alpha(m.mouth, 1)],
    [1, alpha(m.mouth, 1)],
  ]);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    const w = wide * 0.34,
      h = (y1 - y0) * 0.5;
    wash(
      ctx,
      middle.x,
      middle.y + h * 0.15,
      w,
      h,
      alpha(m.tongue, 1),
      alpha(m.tongue, 0.35),
    );
    wash(
      ctx,
      middle.x - w * 0.2,
      middle.y - h * 0.35,
      w * 0.4,
      h * 0.25,
      alpha(m.gleam, 0.6),
      alpha(m.gleam, 0),
    );
    if (teeth) {
      comb(ctx, top, 1, UPPER, m);
      comb(ctx, low, -1, LOWER, m);
    }
  });
  ctx.lineJoin = "round";
  line(ctx, shape, m.mouth, 2.4);
  line(
    ctx,
    through(low.map((p) => ({ x: p.x, y: p.y + 2.8 }))),
    alpha(m.gleam, 0.5),
    1.8,
  );
}
/** Its teeth: where along the lip (-1 to 1), and how long. Small blunt pegs, two of them fangs. */
const UPPER: [u: number, long: number][] = [
    [-0.72, 0.8],
    [-0.46, 1.5],
    [-0.16, 0.8],
    [0.16, 0.8],
    [0.46, 1.5],
    [0.72, 0.8],
  ],
  LOWER: [u: number, long: number][] = [
    [-0.6, 0.9],
    [-0.3, 0.7],
    [0, 0.7],
    [0.3, 0.7],
    [0.6, 0.9],
  ];
/** A row of teeth along a lip, `way` 1 down from it, -1 up. */
function comb(
  ctx: Ctx,
  along: Pt[],
  way: 1 | -1,
  row: [number, number][],
  m: Materials,
) {
  for (const [u, long] of row) {
    const i = ((u + 1) / 2) * STEPS,
      [a, b] = [along[Math.floor(i) - 1], along[Math.ceil(i) + 1]];
    if (!a || !b) continue;
    const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2],
      w = Math.abs(b.x - a.x) * 0.62,
      h = 5.4 * long * way,
      tip = long > 1 ? 0.28 : 0.6;
    const tooth = blob([
      { x: x - w, y: y - 3 * way },
      { x: x + w, y: y - 3 * way },
      { x: x + w * tip, y: y + h * 0.8 },
      { x, y: y + h },
      { x: x - w * tip, y: y + h * 0.8 },
    ]);
    ctx.fillStyle = m.tooth;
    ctx.fill(tooth);
    line(ctx, tooth, tone(m.cream, 0.1, 0.7), 0.8);
  }
}
