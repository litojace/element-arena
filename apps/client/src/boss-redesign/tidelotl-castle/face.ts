// Its face: eyes on their stalks, brows, blush and a mouth on the shell. All
// of it is painted on the body's own solids, so it turns with them.
import { bentPath, shownAt, type Bend } from "../kit/bent";
import { dot, inside, line, ribbon, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { paintFlatRow, type Stretch } from "../kit/flat-teeth";
import { openEye, type EyeColors, type Lash, type Look } from "../kit/eye";
import { DEG, vec, type Pt, type Vec, type View } from "../kit/view";
import { bendOn, laidOn, layOn, lieOn, type Lying } from "../sculpt/laid";
import { ball, curve } from "../solids/field";
import { BODY, EYE, EYEBALL } from "./crab";
import type { Materials } from "./palette";
import { FACED, LEVEL } from "./shape";

// ── eyes ──
export interface Gaze extends Look {
  /** How far its brows' inner ends come down. */
  brow: number;
  /** Its eyes burn gold: round pupils still, its brows are what is stern. */
  burns?: boolean;
}
export const GAZES = {
  idle: { lid: 0.3, tilt: 0.12, glance: 0.1, brow: 2 },
  smug: { lid: 0.42, tilt: 0.16, glance: -0.1, brow: 4, lower: 0.12 },
  glare: { lid: 0.2, tilt: 0.36, brow: 8, pupil: 0.85 },
  wide: { lid: 0, tilt: 0.05, brow: -5, pupil: 0.7 },
  sad: { lid: 0.24, tilt: -0.34, drop: 0.12, brow: -7 },
  hurt: { lid: 0.52, tilt: 0.3, brow: 10, lower: 0.3 },
  annoyed: { lid: 0.34, tilt: 0.34, brow: 8, pupil: 0.8 },
  furious: { lid: 0.14, tilt: 0.55, brow: 12, burns: true, pupil: 0.66 },
} satisfies Record<string, Gaze>;
export const EYES = [
  ...(Object.keys(GAZES) as (keyof typeof GAZES)[]),
  "closed",
  "dizzy",
] as const;
export type Eyes = (typeof EYES)[number];
const W = 23.5,
  H = 22;
const LASHES: Lash[] = [
  [0, 0.3, 0.02, 2.4],
  [2, 0.24, -0.16, 2],
];
/** How far round to our side its face slides, by view: from the side its mouth
 *  would be edge-on, and its eyes go round with it. */
export const SLIPPED = [0, 12, 56];
/** Where a place of an eye's front picture shows, from its ball's middle. */
const onBall = laidOn({
  skin: ball(vec(0, 0, 0), EYEBALL),
  views: LEVEL.slice(0, 3),
  slid: SLIPPED,
});
interface CrabEye {
  out: 1 | -1;
  ball: Pt;
  on: Lying;
}
/** The eyes a view shows; from the side one is behind the other. */
export const eyesIn = (view: number): CrabEye[] =>
  (view === 2 ? ([-1] as const) : ([-1, 1] as const)).map((out) => {
    const ball = LEVEL[view].at(vec(out * EYE.x, EYE.y, EYE.z)),
      on = lieOn(onBall, view, { x: 0, y: 1 }, { w: W, h: H });
    return { out, ball, on: { ...on, x: ball.x + on.x, y: ball.y + on.y } };
  });

/** The views that show its face. */
export const FACING_US = 3;
export function paintEyes(ctx: Ctx, view: number, eyes: Eyes, m: Materials) {
  for (const { out, ball, on } of eyesIn(view)) {
    const at = { x: 0, y: 0 };
    ctx.save();
    if (view) ctx.clip(besideBall(ball, view, out));
    layOn(ctx, on);
    if (eyes === "closed") shutEye(ctx, at, W, out, m);
    else if (eyes === "dizzy") dizzyEye(ctx, at, m);
    else {
      const gaze: Gaze = GAZES[eyes],
        colors: EyeColors = {
          skin: m.shell,
          iris: gaze.burns ? m.rage : m.iris,
          gleam: "#ffffff",
          dark: m.dark,
          sky: "#d8fbff",
        };
      openEye(
        ctx,
        {
          at,
          w: W,
          h: H,
          out,
          plump: true,
          lashes: LASHES,
          fine: 0.8,
          within: seenFrom(on, ballAt(ball, view)),
        },
        gaze,
        colors,
      );
    }
    ctx.restore();
    if (eyes === "closed" || eyes === "dizzy") continue;
    brow(ctx, out, GAZES[eyes].brow, m, browOver(view, ball));
  }
}
/** A shape of the screen, as a drawing that lies `on` it has it. */
function seenFrom({ x, y, across, down }: Lying, shape: Path2D) {
  const p = new Path2D(),
    lies = new DOMMatrix([across.x, across.y, down.x, down.y, x, y]);
  p.addPath(shape, lies.inverse());
  return p;
}
/** How wide an eye's ball is on screen, half of it. */
const ballWide = (view: number) => {
  const { yaw } = LEVEL[view];
  return Math.hypot(EYEBALL.x * Math.cos(yaw), EYEBALL.z * Math.sin(yaw));
};
/** An eye's ball on screen: nothing but its lashes leaves it. */
function ballAt({ x, y }: Pt, view: number) {
  const p = new Path2D();
  p.ellipse(x, y, ballWide(view), EYEBALL.y, 0, 0, Math.PI * 2);
  return p;
}
/** Turned, a lash leaves the ball only on the side we see: past the ball's far
 *  edge it grows out of nothing. */
function besideBall(ball: Pt, view: number, out: number) {
  const p = ballAt(ball, view);
  if (out < 0) p.rect(ball.x - 100, ball.y - 100, 100, 200);
  return p;
}
const shutEye = (ctx: Ctx, at: Pt, w: number, out: number, m: Materials) => {
  const lash = ribbon([
    { x: at.x - w * out, y: at.y - 1, w: 1.4 },
    { x: at.x - w * 0.4 * out, y: at.y + 7, w: 2.6 },
    { x: at.x + w * 0.5 * out, y: at.y + 7, w: 2.8 },
    { x: at.x + w * 1.1 * out, y: at.y - 2, w: 1.6 },
  ]);
  ctx.fillStyle = m.dark;
  ctx.fill(lash);
};
/** Seeing stars: a spiral. */
export function dizzyEye(ctx: Ctx, at: Pt, m: Materials, narrow = 1) {
  const r = 15;
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(narrow, 1);
  dot(ctx, 0, 0, r + 2, r + 2, m.dark);
  dot(ctx, 0, 0, r, r, "#fff4ec");
  const p = new Path2D();
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 4.6,
      k = (i / 60) * r * 0.82;
    p.lineTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  line(ctx, p, m.dark, r * 0.2);
  ctx.restore();
}
/** A brow's middle, from its ball's, and half how long it is. */
const BROW = { up: -23, wide: 19 };
/** It lies over its ball, so it goes round with the ball this far up. */
const BROW_ON = -16;
const browOver = (view: number, ball: Pt) => {
  const home = onBall(view, { x: 0, y: BROW_ON }),
    round = bendOn(onBall, view, { x: 0, y: BROW_ON });
  return ({ x, y }: Pt): Pt => {
    if (!view) return { x: ball.x + x, y: ball.y + y };
    const p = round({ x, y: 0 });
    return {
      x: ball.x + home.x + p.x,
      y: ball.y + home.y + p.y + y - BROW_ON,
    };
  };
};
/** `down`: how far its inner end comes down. */
function brow(
  ctx: Ctx,
  out: number,
  down: number,
  m: Materials,
  over: (p: Pt) => Pt,
) {
  const { up, wide } = BROW;
  ctx.fillStyle = m.brow;
  ctx.fill(
    ribbon([
      { ...over({ x: -wide * out, y: up + down }), w: 3.2 },
      { ...over({ x: 0, y: up - 5 + down * 0.35 }), w: 3.9 },
      { ...over({ x: wide * out, y: up - down * 0.4 }), w: 1.6 },
    ]),
  );
}

// ── what is on its shell ──
/** Round which upright line its face bends. */
const AXIS = 50;
/** The point of its shell in front of (x, y), as the face has slipped. */
export function onShell(x: number, y: number, view: number): Vec {
  const a = Math.atan2(x, 46) - SLIPPED[view] * DEG,
    [s, c] = [Math.sin(a), Math.cos(a)];
  let r = 0;
  for (let i = 0; i < 40; i++) {
    const d = BODY(s * r, y, AXIS + c * r);
    if (d > -0.05) break;
    r -= d * 0.9;
  }
  return vec(s * r, y, AXIS + c * r);
}
/** Its smug grin: a long open curl, higher on its left. */
function grinning(ctx: Ctx, on: (x: number, y: number) => Pt, m: Materials) {
  const edge = (points: [number, number][]) =>
      curve(points.map(([x, y]) => ({ ...on(x, y), z: 0, r: 1 }))),
    lip = edge([
      [-30, 48],
      [-14, 43],
      [4, 42],
      [20, 47],
      [35, 58],
    ]),
    chin = edge([
      [35, 58],
      [26, 40],
      [8, 28],
      [-12, 33],
      [-30, 48],
    ]),
    p = new Path2D();
  for (const { x, y } of [...lip, ...chin]) p.lineTo(x, y);
  p.closePath();
  line(ctx, p, m.lips, 3.6);
  ctx.fillStyle = "#5c1534";
  ctx.fill(p);
  inside(ctx, p, () => {
    teethUnder(ctx, lip, m.lips, SMIRK_ROW);
    const tongue = on(6, 28);
    dot(ctx, tongue.x, tongue.y, 17, 6, "#f0607c");
  });
}
export const MOUTHS = [
  "smirk",
  "grin",
  "snarl",
  "roar",
  "o",
  "sad",
  "wavy",
] as const;
export type Mouth = (typeof MOUTHS)[number];

export function paintCheeks(ctx: Ctx, view: View, m: Materials) {
  if (view.index >= FACING_US) return;
  for (const s of [-1, 1]) {
    const p = onShell(56 * s, 50, view.index),
      { x, y } = view.at(p),
      turned = Math.atan2(p.x, p.z - AXIS) + view.yaw,
      narrow = Math.cos(turned);
    if (narrow < 0.15) continue;
    wash(
      ctx,
      x,
      y,
      13 * narrow,
      8,
      alpha(m.blush, 0.55),
      alpha(m.blush, 0),
      0,
      0.25,
    );
  }
}
/** Half its open mouth, corner to middle. */
export const MOUTH_HALF = 27;
/** The middle of its mouth from a view, and how much it narrows there. */
export function mouthAt(index: number) {
  const on = (x: number) => FACED[index].at(onShell(x, 45, index)),
    wide = on(MOUTH_HALF).x - on(-MOUTH_HALF).x;
  return { ...on(0), narrow: index ? wide / (2 * MOUTH_HALF) : 1 };
}
export function paintMouth(
  ctx: Ctx,
  index: number,
  mouth: Mouth,
  m: Materials,
) {
  const view = FACED[index],
    on = (x: number, y: number) => view.at(onShell(x, y, index)),
    lips = (points: [number, number][], thick = 4.5) => {
      ctx.fillStyle = m.lips;
      ctx.fill(
        ribbon(
          curve(
            points.map(([x, y], i) => ({
              ...on(x, y),
              r: (thick / 2) * (i && i < points.length - 1 ? 1 : 0.55),
            })),
          ).map(({ x, y, r }) => ({ x, y, w: r })),
        ),
      );
    };
  if (mouth === "smirk") grinning(ctx, on, m);
  else if (mouth === "sad")
    lips([
      [-14, 36],
      [-7, 44],
      [0, 47],
      [7, 44],
      [14, 36],
    ]);
  else if (mouth === "wavy")
    lips([
      [-20, 42],
      [-10, 47],
      [0, 41],
      [10, 47],
      [20, 42],
    ]);
  else {
    const { x, y } = mouthAt(index);
    ctx.save();
    if (index) openMouth(ctx, OPEN[mouth], ({ x, y }) => on(x, 45 - y));
    else {
      ctx.translate(x, y);
      openMouth(ctx, OPEN[mouth]);
    }
    ctx.restore();
  }
}
interface Open {
  w: number;
  h: number;
  /** Its corners: up in a grin, down in a snarl. */
  corners: number;
  /** Its upper row of teeth shows. */
  teeth?: boolean;
}
const OPEN: Record<Exclude<Mouth, "smirk" | "sad" | "wavy">, Open> = {
  grin: { w: 24, h: 13, corners: 8, teeth: true },
  snarl: { w: 26, h: 12, corners: -4 },
  roar: { w: 28, h: 19, corners: 2 },
  o: { w: 12, h: 14, corners: 1 },
};
/** A mouth wide open, its middle at the origin: a tongue, and its teeth. Turned,
 *  `bend` lays it round the shell. */
function openMouth(ctx: Ctx, { w, h, corners, teeth }: Open, bend?: Bend) {
  const p = bentPath(bend, (p) => {
      p.moveTo(-w, -corners);
      p.quadraticCurveTo(0, -h * 0.75 + corners * 0.6, w, -corners);
      p.bezierCurveTo(w * 0.95, h * 1.25, -w * 0.95, h * 1.25, -w, -corners);
      p.closePath();
    }),
    soft = (x: number, y: number, rx: number, ry: number, color: string) => {
      const at = bend?.({ x, y }) ?? { x, y };
      dot(ctx, at.x, at.y, rx * shownAt(bend, { x, y }), ry, color);
    };
  line(ctx, p, "#2a0c24", 5);
  ctx.fillStyle = "#5c1534";
  ctx.fill(p);
  inside(ctx, p, () => {
    soft(0, -h * 0.3, w * 0.8, h * 0.6, "#2a0c24");
    soft(0, h * 0.95, w * 0.62, h * 0.5, "#f0607c");
    soft(-w * 0.15, h * 0.75, w * 0.2, h * 0.12, "#ffa3b4");
    if (teeth)
      teethUnder(
        ctx,
        Array.from({ length: 21 }, (_, i) => {
          const t = i / 20,
            at = {
              x: w * (2 * t - 1),
              y:
                -corners * (1 - 2 * t + 2 * t * t) +
                2 * t * (1 - t) * (-h * 0.75 + corners * 0.6),
            };
          return bend?.(at) ?? at;
        }),
        "#2a0c24",
      );
  });
}

// ── its teeth ──
const TOOTH = { long: 6.6, color: "#fff3dc", fine: 0.9 },
  /** Its row: clear of the corners, which would cut a tooth to a sliver. */
  ROW: Stretch = { from: -0.74, to: 0.74, count: 6 };
/** Its smirk's stops before the lip curls up its cheek. */
const SMIRK_ROW: Stretch = { from: -0.7, to: 0.42, count: 5 };
/** A place on the row that hangs from a lip (kit/flat-teeth.ts). */
const rowUnder = (lip: Pt[]) => (u: number, down: number) => {
  const t = ((u + 1) / 2) * (lip.length - 1),
    i = Math.min(lip.length - 2, Math.max(0, Math.floor(t))),
    [a, b] = [lip[i], lip[i + 1]],
    k = t - i;
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k + down * TOOTH.long,
  };
};
const teethUnder = (ctx: Ctx, lip: Pt[], seam: string, row = ROW) =>
  paintFlatRow(
    ctx,
    rowUnder(lip),
    { tooth: TOOTH.color, seam, fine: TOOTH.fine },
    row,
  );
