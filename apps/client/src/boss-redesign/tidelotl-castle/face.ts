// Its face: eyes on their stalks, brows, blush and a mouth on the shell. All
// of it is painted on the body's own solids, so it turns with them.
import { dot, inside, line, ribbon, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { openEye, type EyeColors, type Lash, type Look } from "../kit/eye";
import { DEG, vec, type Pt, type Vec, type View } from "../kit/view";
import { curve } from "../solids/field";
import { BODY, EYE, EYEBALL } from "./crab";
import type { Materials } from "./palette";
import { FACED, LEVEL } from "./shape";

// ── eyes ──
interface Gaze extends Look {
  /** How far its brows' inner ends come down. */
  brow: number;
}
const GAZES = {
  idle: { lid: 0.3, tilt: 0.12, glance: 0.1, brow: 2 },
  smug: { lid: 0.42, tilt: 0.16, glance: -0.1, brow: 4, lower: 0.12 },
  glare: { lid: 0.2, tilt: 0.36, brow: 8, pupil: 0.85 },
  wide: { lid: 0, tilt: 0.05, brow: -5, pupil: 0.7 },
  sad: { lid: 0.24, tilt: -0.34, drop: 0.12, brow: -7 },
  hurt: { lid: 0.52, tilt: 0.3, brow: 10, lower: 0.3 },
  annoyed: { lid: 0.34, tilt: 0.34, brow: 8, pupil: 0.8 },
  furious: { lid: 0.14, tilt: 0.55, brow: 12, lit: true },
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
/** How far round its ball each eye has turned from us: [its right, its left]. */
const TURNED: [right: number, left?: number][] = [[0, 0], [20, 40], [36]];

/** The views that show its face. */
export const FACING_US = 3;
export function paintEyes(ctx: Ctx, view: number, eyes: Eyes, m: Materials) {
  TURNED[view].forEach((deg = 0, i) => {
    const out = i ? 1 : -1,
      ball = LEVEL[view].at(vec(out * EYE.x, EYE.y, EYE.z)),
      narrow = Math.cos(deg * DEG),
      at = { x: ball.x + Math.sin(deg * DEG) * 12, y: ball.y + 1 };
    if (eyes === "closed") shutEye(ctx, at, W * narrow, out, m);
    else if (eyes === "dizzy") dizzyEye(ctx, at, narrow, m);
    else {
      const gaze: Gaze = GAZES[eyes],
        colors: EyeColors = {
          skin: m.shell,
          iris: gaze.lit ? m.rage : m.iris,
          gleam: "#ffffff",
          dark: m.dark,
          sky: "#d8fbff",
        };
      openEye(
        ctx,
        {
          at,
          w: W * narrow,
          h: H,
          out,
          plump: true,
          lashes: LASHES,
          fine: 0.8,
          within: ballAt(ball, view),
        },
        gaze,
        colors,
      );
      brow(ctx, { x: at.x, y: at.y - 24 }, 19 * narrow, out, gaze.brow, m);
    }
  });
}
/** An eye's ball on screen: nothing but its lashes leaves it. */
function ballAt({ x, y }: Pt, view: number) {
  const { yaw } = LEVEL[view],
    p = new Path2D();
  p.ellipse(
    x,
    y,
    Math.hypot(EYEBALL.x * Math.cos(yaw), EYEBALL.z * Math.sin(yaw)),
    EYEBALL.y,
    0,
    0,
    Math.PI * 2,
  );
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
export function dizzyEye(ctx: Ctx, at: Pt, narrow: number, m: Materials) {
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
function brow(
  ctx: Ctx,
  at: Pt,
  wide: number,
  out: number,
  down: number,
  m: Materials,
) {
  ctx.fillStyle = m.brow;
  ctx.fill(
    ribbon([
      { x: at.x - wide * out, y: at.y + down, w: 3.2 },
      { x: at.x, y: at.y - 5 + down * 0.35, w: 3.9 },
      { x: at.x + wide * out, y: at.y - down * 0.4, w: 1.6 },
    ]),
  );
}

// ── what is on its shell ──
/** Round which upright line its face bends. */
const AXIS = 50;
/** How far round to our side its mouth and cheeks slip, by view. */
const SLIPPED = [0, -12, -56];
/** The point of its shell in front of (x, y), as the face has slipped. */
export function onShell(x: number, y: number, view: number): Vec {
  const a = Math.atan2(x, 46) + SLIPPED[view] * DEG,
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
  if (mouth === "smirk") {
    grinning(ctx, on, m);
    fang(ctx, on(17, 43), m);
  } else if (mouth === "sad")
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
    const at = on(0, 45),
      a = SLIPPED[index] * DEG + view.yaw;
    ctx.save();
    ctx.translate(at.x, at.y);
    ctx.scale(Math.cos(a) * (index === 2 ? 0.8 : 1), 1);
    openMouth(ctx, OPEN[mouth]);
    ctx.restore();
  }
}
interface Open {
  w: number;
  h: number;
  /** Its corners: up in a grin, down in a snarl. */
  corners: number;
  fangs: number;
}
const OPEN: Record<Exclude<Mouth, "smirk" | "sad" | "wavy">, Open> = {
  grin: { w: 24, h: 13, corners: 8, fangs: 5 },
  snarl: { w: 26, h: 12, corners: -4, fangs: 6 },
  roar: { w: 28, h: 19, corners: 2, fangs: 7 },
  o: { w: 12, h: 14, corners: 1, fangs: 0 },
};
/** A mouth wide open, its middle at the origin: a tongue, and its fangs. */
function openMouth(ctx: Ctx, { w, h, corners, fangs }: Open) {
  const p = new Path2D();
  p.moveTo(-w, -corners);
  p.quadraticCurveTo(0, -h * 0.75 + corners * 0.6, w, -corners);
  p.bezierCurveTo(w * 0.95, h * 1.25, -w * 0.95, h * 1.25, -w, -corners);
  p.closePath();
  line(ctx, p, "#2a0c24", 5);
  ctx.fillStyle = "#5c1534";
  ctx.fill(p);
  inside(ctx, p, () => {
    dot(ctx, 0, -h * 0.3, w * 0.8, h * 0.6, "#2a0c24");
    dot(ctx, 0, h * 0.95, w * 0.62, h * 0.5, "#f0607c");
    dot(ctx, -w * 0.15, h * 0.75, w * 0.2, h * 0.12, "#ffa3b4");
    if (!fangs) return;
    for (const s of [-1, 1]) {
      const x = s * w * 0.56,
        tooth = new Path2D();
      tooth.moveTo(x - fangs * 0.6, -h * 0.62);
      tooth.lineTo(x + fangs * 0.6, -h * 0.62);
      tooth.lineTo(x, -h * 0.42 + fangs * 2);
      tooth.closePath();
      ctx.fillStyle = "#fffaf0";
      ctx.fill(tooth);
    }
  });
}
function fang(ctx: Ctx, at: Pt, m: Materials) {
  const tooth = new Path2D();
  tooth.moveTo(at.x - 4.4, at.y);
  tooth.lineTo(at.x + 4.4, at.y);
  tooth.lineTo(at.x, at.y + 9);
  tooth.closePath();
  line(ctx, tooth, m.lips, 2.6);
  ctx.fillStyle = "#fffaf0";
  ctx.fill(tooth);
}
