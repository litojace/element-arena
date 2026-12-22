/**
 * The dream airship's rail (chapter 4, panel 1): the corner of the deck you
 * wake on, in front of the view. A level deck of plum planks inside a
 * gold-lined rail that rounds off at the bow, a stay up to the balloon, a
 * sandbag over the side, and a crate for a small sleeper (the comic puts it
 * there; the picture is empty). All of it by one perspective
 * (heights-view.ts).
 */
import { css, ink, mix, pen, trace, type Ctx, type RGB } from "./brush";
import { duskShade, form, type FormLook } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { scaleAt, seen, type Point3, type View } from "./heights-view";

/** The picture's size, in the frame's units. */
export const RAIL_SIZE = { w: 1000, h: 900 } as const;

const VIEW: View = { x: 1150, eye: 1.6, focal: 1200 };
/** The rail's top over the deck, and the cap's thickness and half width. */
const RAIL_UP = 0.68,
  CAP = 0.09,
  CAP_HALF = 0.09;
/** The crate: its left front foot, width, height and depth, in metres. */
const CRATE = { across: -4.2, away: 5.06, w: 0.78, h: 0.5, deep: 0.42 };
/** The middle of its lid, where a sleeper's feet go (picture units). */
export const CRATE_LID = seen(VIEW, [
  CRATE.across + CRATE.w / 2,
  CRATE.h,
  CRATE.away + CRATE.deep * 0.45,
]);

type Pts = [number, number][];

/** The bow's round: where the straight side ends, and its two radii. */
const BOW = { across: -3.9, away: 3.2, rx: 2.7, rz: 2.8 };
/** Where the rail stands, on the deck: `s` -1..0 along the side, 0..1
 *  round the bow, 1..2 back past the eye. */
function side(s: number, out = 0): Point3 {
  if (s <= 0) return [BOW.across + s * 4, 0, BOW.away + BOW.rz + out];
  if (s > 1) return [BOW.across + BOW.rx + out, 0, BOW.away - (s - 1) * 1.6];
  const a = (s * Math.PI) / 2;
  return [
    BOW.across + (BOW.rx + out) * Math.sin(a),
    0,
    BOW.away + (BOW.rz + out) * Math.cos(a),
  ];
}
const lift = ([x, , z]: Point3, up: number): Point3 => [x, up, z];
const along = (up: number, out: number, from = -1, to = 2): Pts =>
  Array.from({ length: 91 }, (_, i) =>
    seen(VIEW, lift(side(from + ((to - from) * i) / 90, out), up)),
  );
/** The strip between two lines along the side. */
const strip = (a: Pts, b: Pts): Pts => [...a, ...[...b].reverse()];

const boxOf = (pts: Pts) => {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};
const solid = (
  c: Ctx,
  pts: Pts,
  col: RGB,
  light: HeightsLight,
  look: FormLook,
) => form(c, (p) => trace(p, pts), boxOf(pts), col, light, look);

export function shipRail(c: Ctx, light: HeightsLight) {
  const railAt = (s: number, up: number) => seen(VIEW, lift(side(s), up));
  const stayAt = railAt(-0.32, RAIL_UP);
  stay(c, stayAt, light);
  sandbag(c, ...railAt(0.36, RAIL_UP - CAP), light);
  deck(c, light);
  // The plum sill the balusters stand on, then they, then the cap.
  solid(c, strip(along(0.1, -0.08), along(0, -0.08)), HEIGHTS.plum, light, {
    seed: 3,
    line: 2.6,
    round: 0.4,
  });
  for (let s = -0.94; s < 0.94; s += s < 0 ? 0.115 : 0.105) {
    const [x, top] = railAt(s, RAIL_UP - CAP),
      [, foot] = railAt(s, 0.08);
    baluster(c, x, top, foot, light);
  }
  newel(c, 0.06, light);
  newel(c, 0.7, light);
  cap(c, light);
  for (const s of [0.06, 0.7]) ball(c, s, light);
  lashing(c, stayAt, light);
  crate(c, light);
}

/** The handrail: its inner face with a gold line, and its flat top. */
function cap(c: Ctx, light: HeightsLight) {
  const low = RAIL_UP - CAP;
  solid(
    c,
    strip(along(RAIL_UP, -CAP_HALF), along(low, -CAP_HALF)),
    HEIGHTS.wood,
    light,
    { seed: 5, line: 2.4, round: 0.4, grain: 0.8, wood: 0 },
  );
  solid(
    c,
    strip(along(low + 0.035, -CAP_HALF), along(low, -CAP_HALF)),
    HEIGHTS.gold,
    light,
    { line: 1.8, round: 0.6, grain: 0.2 },
  );
  solid(
    c,
    strip(along(RAIL_UP, CAP_HALF), along(RAIL_UP, -CAP_HALF)),
    HEIGHTS.woodLit,
    light,
    { seed: 6, line: 2.6, round: 0.4, grain: 0.8, wood: 0 },
  );
}

/** Planks running the ship's length, level, wider as they come nearer. */
function deck(c: Ctx, light: HeightsLight) {
  const floor: Pts = [...along(0, 0), [-300, 1700]];
  const box = { x: -20, y: 780, w: 860, h: 140 };
  form(c, (p) => trace(p, floor), box, HEIGHTS.wood, light, {
    seed: 8,
    line: 2,
    round: 0.35,
    grain: 0.8,
    wood: 0,
    pattern: (p) => {
      const far = BOW.away + BOW.rz,
        wide = 0.26;
      for (let k = 1; k < 9; k++) {
        const away = far - k * wide;
        p.beginPath();
        p.moveTo(...seen(VIEW, [-9, 0, away]));
        p.lineTo(...seen(VIEW, [0, 0, away]));
        ink(p, 2, 0.5);
        // Where one plank ends and the next begins.
        for (let across = -7 + ((k * 1.7) % 2.3); across < 0; across += 2.3) {
          p.beginPath();
          p.moveTo(...seen(VIEW, [across, 0, away]));
          p.lineTo(...seen(VIEW, [across, 0, away + wide]));
          ink(p, 1.8, 0.45);
        }
      }
    },
  });
}

function baluster(
  c: Ctx,
  x: number,
  y0: number,
  y1: number,
  light: HeightsLight,
) {
  const h = y1 - y0,
    w = h * 0.12;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.5, y0);
      p.lineTo(x - w * 0.35, y0 + h * 0.2);
      p.bezierCurveTo(
        x - w * 0.5,
        y0 + h * 0.42,
        x - w * 1.05,
        y0 + h * 0.6,
        x - w * 0.8,
        y0 + h * 0.76,
      );
      p.quadraticCurveTo(x - w * 0.4, y0 + h * 0.88, x - w * 0.6, y1);
      p.lineTo(x + w * 0.6, y1);
      p.quadraticCurveTo(
        x + w * 0.4,
        y0 + h * 0.88,
        x + w * 0.8,
        y0 + h * 0.76,
      );
      p.bezierCurveTo(
        x + w * 1.05,
        y0 + h * 0.6,
        x + w * 0.5,
        y0 + h * 0.42,
        x + w * 0.35,
        y0 + h * 0.2,
      );
      p.lineTo(x + w * 0.5, y0);
      p.closePath();
    },
    { x: x - w, y: y0, w: w * 2, h },
    HEIGHTS.woodLit,
    light,
    { line: 2.4, seed: Math.round(x), wood: "upright" },
  );
}

/** A square post at `s` along the side, that a gold ball crowns. */
function newel(c: Ctx, s: number, light: HeightsLight) {
  const at = side(s);
  const w = 0.17 * scaleAt(VIEW, at[2]);
  const [x, top] = seen(VIEW, lift(at, RAIL_UP + 0.05)),
    [, foot] = seen(VIEW, at);
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w / 2, top, w, foot - top, 4);
    },
    { x: x - w / 2, y: top, w, h: foot - top },
    HEIGHTS.wood,
    light,
    { line: 2.6, grain: 0.8, seed: 12, wood: "upright" },
  );
}
function ball(c: Ctx, s: number, light: HeightsLight) {
  const at = side(s);
  const r = 0.085 * scaleAt(VIEW, at[2]);
  const [x, y] = seen(VIEW, lift(at, RAIL_UP));
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, y, r * 0.95, r * 0.4, 0, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r / 2, w: r * 2, h: r },
    HEIGHTS.goldDeep,
    light,
    { line: 2, grain: 0.2 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y - r * 1.05, r, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r * 2, w: r * 2, h: r * 2 },
    HEIGHTS.gold,
    light,
    { line: 2.4, grain: 0.15 },
  );
}

/** A rope from the rail up to the balloon, out of the picture. */
function stay(c: Ctx, [x, y]: readonly [number, number], light: HeightsLight) {
  const lean = 92,
    top = -20;
  const line = () => {
    c.beginPath();
    c.moveTo(x, y + 4);
    c.lineTo(x - lean, top);
  };
  line();
  ink(c, 12, 0.85);
  line();
  c.lineWidth = pen(9);
  c.strokeStyle = css(lit(HEIGHTS.rope, -0.15, light));
  c.stroke();
  // The rope's lay.
  for (let k = 0; k < 60; k++) {
    const t = k / 60;
    const px = x - lean * t,
      py = y - (y - top) * t;
    c.beginPath();
    c.moveTo(px - 4, py + 2);
    c.lineTo(px + 3, py - 5);
    c.lineWidth = pen(1.8);
    c.strokeStyle = css(HEIGHTS.ropeDeep, 0.8);
    c.stroke();
  }
}

/** The stay's turns round the rail, where it is made fast. */
function lashing(
  c: Ctx,
  [x, y]: readonly [number, number],
  light: HeightsLight,
) {
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.ellipse(x - 12 + k * 9, y + 8, 5, 20, 0.12, 0, Math.PI * 2);
    c.fillStyle = css(lit(HEIGHTS.rope, 0.25 - k * 0.12, light));
    c.fill();
    ink(c, 2, 0.75);
  }
}

/** A sandbag slung from the rail, hanging plumb outside it. */
function sandbag(c: Ctx, x: number, y: number, light: HeightsLight) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + 58);
  ink(c, 8, 0.8);
  c.lineWidth = pen(5.5);
  c.strokeStyle = css(lit(HEIGHTS.rope, 0, light));
  c.stroke();
  const top = y + 50,
    h = 128,
    w = 92;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 13, top + 12);
      p.bezierCurveTo(
        x - w * 0.5,
        top + 26,
        x - w * 0.62,
        top + h,
        x - w * 0.3,
        top + h,
      );
      p.quadraticCurveTo(x, top + h + 9, x + w * 0.3, top + h);
      p.bezierCurveTo(
        x + w * 0.62,
        top + h,
        x + w * 0.5,
        top + 26,
        x + 13,
        top + 12,
      );
      p.quadraticCurveTo(x + 24, top - 6, x + 15, top - 12);
      p.quadraticCurveTo(x, top - 3, x - 15, top - 12);
      p.quadraticCurveTo(x - 24, top - 6, x - 13, top + 12);
      p.closePath();
    },
    { x: x - w * 0.6, y: top - 14, w: w * 1.2, h: h + 24 },
    mix(HEIGHTS.rope, HEIGHTS.plaster, 0.3),
    light,
    {
      line: 2.6,
      grain: 0.9,
      cell: 2.5,
      seed: 21,
      pattern: (p) => {
        // Folds from the neck, a patch with its stitches.
        for (const k of [-0.7, -0.25, 0.3, 0.72]) {
          p.beginPath();
          p.moveTo(x + k * 12, top + 14);
          p.quadraticCurveTo(x + k * 40, top + 40, x + k * 44, top + 74);
          ink(p, 1.8, 0.4);
        }
      },
    },
  );
  c.beginPath();
  c.ellipse(x, top + 12, 15, 5, 0, 0, Math.PI * 2);
  c.fillStyle = css(lit(HEIGHTS.ropeDeep, 0, light));
  c.fill();
  ink(c, 2, 0.8);
}

/** A crate of boards: its lid, its front and the side the eye sees. */
function crate(c: Ctx, light: HeightsLight) {
  const { across: x0, away: z0, w, h, deep } = CRATE;
  const x1 = x0 + w,
    z1 = z0 + deep;
  const face = (...pts: Point3[]) => pts.map((p) => seen(VIEW, p));
  const [lx, ly] = seen(VIEW, [x0 + w / 2, 0, z0]);
  const m = scaleAt(VIEW, z0);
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
  solid(
    c,
    face([x1, h, z0], [x1, h, z1], [x1, 0, z1], [x1, 0, z0]),
    HEIGHTS.woodDeep,
    light,
    { ...boards, seed: 32, wood: 0 },
  );
  const seams = (p: Ctx) => {
    for (let k = 1; k < 4; k++) {
      const up = (h * k) / 4;
      p.beginPath();
      p.moveTo(...seen(VIEW, [x0, up, z0]));
      p.lineTo(...seen(VIEW, [x1, up, z0]));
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
      const [x, y] = seen(VIEW, [nx, up, z0]);
      c.beginPath();
      c.arc(x, y, 2.6, 0, Math.PI * 2);
      c.fillStyle = css(HEIGHTS.woodDeep);
      c.fill();
    }
}
