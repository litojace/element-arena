/** What lies about on the airship's deck (chapter 4, panels 1 and 2). */
import { css, ink, inkCss, pen, type Ctx } from "./brush";
import { duskShade, form, groundShade, solid } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { scaleAt, seen, type Point3, type View } from "./heights-view";

/** A crate: its left front foot, width, height and depth, in metres. */
export interface Crate {
  across: number;
  away: number;
  w: number;
  h: number;
  deep: number;
}
/** The middle of its lid, where a sleeper's feet go (picture units). */
export const crateLid = (view: View, k: Crate) =>
  seen(view, [k.across + k.w / 2, k.h, k.away + k.deep * 0.45]);

/** A crate of boards: its lid, its front and the side the eye sees. */
export function crate(
  c: Ctx,
  view: View,
  { across: x0, away: z0, w, h, deep }: Crate,
  light: HeightsLight,
) {
  const x1 = x0 + w,
    z1 = z0 + deep;
  const face = (...pts: Point3[]) => pts.map((p) => seen(view, p));
  const [lx, ly] = seen(view, [x0 + w / 2, 0, z0]);
  const m = scaleAt(view, z0);
  duskShade(c, (s) => {
    s.beginPath();
    s.ellipse(
      lx - light.side * 0.3 * m,
      ly - 0.05 * m,
      w * 0.66 * m,
      0.09 * m,
      0,
      0,
      Math.PI * 2,
    );
    s.fill();
  });
  const boards = { grain: 0.9, round: 0.5, line: 2.6 };
  solid(
    c,
    face([x0, h, z0], [x0, h, z1], [x1, h, z1], [x1, h, z0]),
    HEIGHTS.woodLit,
    light,
    { ...boards, line: 2.4, seed: 31, wood: 0 },
  );
  // The side the eye sees: the one toward the middle of the view.
  const near = x0 > 0 ? x0 : x1;
  const inSun = (near === x0) === light.side < 0;
  solid(
    c,
    face([near, h, z0], [near, h, z1], [near, 0, z1], [near, 0, z0]),
    inSun ? HEIGHTS.woodLit : HEIGHTS.woodDeep,
    light,
    { ...boards, seed: 32, wood: 0 },
  );
  const seams = (p: Ctx) => {
    for (let k = 1; k < 4; k++) {
      const up = (h * k) / 4;
      p.beginPath();
      p.moveTo(...seen(view, [x0, up, z0]));
      p.lineTo(...seen(view, [x1, up, z0]));
      ink(p, 2, 0.6);
    }
  };
  solid(
    c,
    face([x0, h, z0], [x1, h, z0], [x1, 0, z0], [x0, 0, z0]),
    HEIGHTS.wood,
    light,
    { ...boards, seed: 33, wood: 0, pattern: seams },
  );
  const e = 0.1;
  const batten = (
    a: readonly [number, number],
    b: readonly [number, number],
    seed: number,
    upright: boolean,
  ) =>
    solid(
      c,
      face(
        [a[0], b[1], z0],
        [b[0], b[1], z0],
        [b[0], a[1], z0],
        [a[0], a[1], z0],
      ),
      HEIGHTS.woodLit,
      light,
      {
        line: 2.2,
        round: 0.4,
        grain: 0.8,
        seed,
        wood: upright ? "upright" : 0,
      },
    );
  batten([x0, h - e], [x1, h], 41, false);
  batten([x0, 0], [x1, e], 42, false);
  batten([x0, 0], [x0 + e, h], 43, true);
  batten([x1 - e, 0], [x1, h], 44, true);
  for (const nx of [x0 + e / 2, x1 - e / 2])
    for (const up of [e / 2, h - e / 2]) {
      const [x, y] = seen(view, [nx, up, z0]);
      c.beginPath();
      c.arc(x, y, 2.6, 0, Math.PI * 2);
      c.fillStyle = css(HEIGHTS.woodDeep);
      c.fill();
    }
}

/** How thick a coil's rope is, `w` the coil's width; how flat it lies. */
const ROPE = 0.062,
  FLAT = 0.25;
/** How many turns it is high. */
const HIGH = 4;

/** A coil of thick rope, `w` across, its foot at (x, y), its end run out. */
export function coil(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
) {
  const thick = w * ROPE,
    rx = w / 2 - thick / 2,
    foot = y - rx * FLAT - thick / 2;
  duskShade(c, (s) => groundShade(s, x, y - thick, w, w * 0.3, light));
  // Its loose end, along the deck.
  strand(
    c,
    Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      return [
        x + rx * (0.2 + 1.25 * t),
        foot + rx * FLAT * (1 - 0.72 * t) + Math.sin(t * 6) * thick * 0.7,
      ];
    }),
    thick,
    light,
  );
  // The far half of each turn, then the hollow, then the near halves.
  const turn = (cy: number, r: number, from: number, to: number) =>
    strand(
      c,
      Array.from({ length: 61 }, (_, i) => {
        const a = from + ((to - from) * i) / 60;
        return [x + Math.cos(a) * r, cy + Math.sin(a) * r * FLAT];
      }),
      thick,
      light,
    );
  const level = (k: number) => foot - k * thick * 0.86;
  c.beginPath();
  c.ellipse(x, level(HIGH - 1), rx, rx * FLAT, 0, 0, Math.PI * 2);
  c.fillStyle = css(lit(HEIGHTS.woodDeep, -0.6, light));
  c.fill();
  const rings = [0.52, 0.72, 0.9].map((q) => rx * q);
  for (const r of rings) turn(level(HIGH - 1.4), r, 0, Math.PI * 2);
  for (let k = 0; k < HIGH; k++) turn(level(k), rx, 0, Math.PI);
  turn(level(HIGH - 1), rx, 0, Math.PI * 2);
}
/** How far over its foot someone lies on it (picture units). */
export const coilTop = (w: number) =>
  (w / 2) * FLAT + w * ROPE * (0.5 + (HIGH - 1) * 0.86 + 0.4);

/** A length of rope through `pts`: round, twisted, inked along its sides. */
function strand(
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  thick: number,
  light: HeightsLight,
) {
  const line = (dy = 0) => {
    c.beginPath();
    pts.forEach(([px, py], i) =>
      i ? c.lineTo(px, py + dy) : c.moveTo(px, py + dy),
    );
  };
  c.lineCap = "round";
  c.lineJoin = "round";
  const stroke = (w: number, col: string, dy = 0) => {
    line(dy);
    c.lineWidth = pen(w);
    c.strokeStyle = col;
    c.stroke();
  };
  // (Its thickness in the pen's own units.)
  const den = thick / pen(1);
  stroke(den + 2.6, inkCss(0.8));
  stroke(den, css(lit(HEIGHTS.ropeDeep, 0.1, light)));
  stroke(den * 0.72, css(lit(HEIGHTS.rope, -0.12, light)), -thick * 0.1);
  stroke(den * 0.24, css(lit(HEIGHTS.rope, 0.9, light)), -thick * 0.24);
  // Its twist: short slanting creases, one every rope's width along.
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1],
      [bx, by] = pts[i];
    const long = Math.hypot(bx - ax, by - ay);
    for (run += long; run > thick * 0.72; run -= thick * 0.72) {
      const t = 1 - run / Math.max(long, 1e-6) + (thick * 0.72) / long;
      const q = Math.min(1, Math.max(0, t));
      const [px, py] = [ax + (bx - ax) * q, ay + (by - ay) * q];
      c.beginPath();
      c.moveTo(px - thick * 0.34, py + thick * 0.4);
      c.quadraticCurveTo(
        px,
        py + thick * 0.1,
        px + thick * 0.3,
        py - thick * 0.42,
      );
      c.lineWidth = pen(1.8);
      c.strokeStyle = css(HEIGHTS.ropeDeep, 0.9);
      c.stroke();
    }
  }
}

/** A barrel standing at (x, y), `h` tall. */
export function barrel(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  light: HeightsLight,
) {
  const w = h * 0.72,
    lid = h * 0.1;
  duskShade(c, (s) => groundShade(s, x, y - 2, w, h * 0.5, light));
  const bulge = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - w * 0.4, y - h + lid);
    p.quadraticCurveTo(x - w * 0.62, y - h * 0.48, x - w * 0.4, y - lid * 0.6);
    p.quadraticCurveTo(x, y + lid * 0.7, x + w * 0.4, y - lid * 0.6);
    p.quadraticCurveTo(x + w * 0.62, y - h * 0.48, x + w * 0.4, y - h + lid);
    p.closePath();
  };
  form(
    c,
    bulge,
    { x: x - w / 2, y: y - h, w, h: h + lid },
    HEIGHTS.wood,
    light,
    {
      line: 2.6,
      grain: 0.9,
      wood: "upright",
      seed: 91,
      pattern: (p) => {
        for (const k of [-0.24, -0.08, 0.08, 0.24]) {
          p.beginPath();
          p.moveTo(x + k * w, y - h);
          p.quadraticCurveTo(x + k * w * 1.5, y - h * 0.48, x + k * w, y + lid);
          ink(p, 1.8, 0.5);
        }
        for (const t of [0.24, 0.72]) {
          p.beginPath();
          p.moveTo(x - w, y - h * (1 - t));
          p.quadraticCurveTo(
            x,
            y - h * (1 - t) + lid * 1.5,
            x + w,
            y - h * (1 - t),
          );
          ink(p, 13, 0.7);
          p.lineWidth = pen(9.5);
          p.strokeStyle = css(lit(HEIGHTS.goldDeep, 0.25, light));
          p.stroke();
        }
      },
    },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, y - h + lid, w * 0.41, lid * 0.9, 0, 0, Math.PI * 2);
    },
    { x: x - w * 0.41, y: y - h, w: w * 0.82, h: lid * 2 },
    HEIGHTS.woodLit,
    light,
    { line: 2.4, grain: 0.8, wood: 0, seed: 92, round: 0.4 },
  );
}
