/**
 * Astrabun's mortar (chapter 4): hewn from one round of trunk, waisted, two
 * grips cut in its foot, a round of mochi heaped in its hollow.
 */
import { blob, css, ink, mix, pen, type Ctx } from "./brush";
import { duskShade, form, groundShade } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

/** Wider than it stands, for its shade on the ground, away from the light. */
export const MORTAR_BOX = { w: 300, h: 216 } as const;

/** The middle of its rim, and its foot, in the box. */
const x = MORTAR_BOX.w / 2,
  top = 66,
  foot = 200;

/**
 * The mortar with its mochi: `heaped`, `stepped` in (a great round paw's
 * print), or `struck` (pressed down where a mallet lands, lower than the
 * heap everywhere, so the heap painted over it hides it whole).
 */
export function mortar(
  c: Ctx,
  light: HeightsLight,
  mochi: "heaped" | "stepped" | "struck" = "heaped",
) {
  const R = 92,
    ry = 25;
  duskShade(c, (s) => groundShade(s, x, foot - 6, 150, 46, light));
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - R, top);
      p.bezierCurveTo(x - R, top + 50, x - 62, top + 58, x - 62, top + 78);
      p.bezierCurveTo(x - 62, top + 100, x - 82, top + 104, x - 82, foot - 12);
      p.quadraticCurveTo(x, foot + 14, x + 82, foot - 12);
      p.bezierCurveTo(x + 82, top + 104, x + 62, top + 100, x + 62, top + 78);
      p.bezierCurveTo(x + 62, top + 58, x + R, top + 50, x + R, top);
      p.closePath();
    },
    { x: x - R, y: top, w: R * 2, h: foot - top + 6 },
    HEIGHTS.wood,
    light,
    { wood: "upright", grain: 0.9, line: 2.6, lineAlpha: 1, seed: 21 },
  );
  // A band of rope at its waist.
  for (const dy of [-5, 5]) {
    c.beginPath();
    c.ellipse(x, top + 74 + dy, 62, 11, 0, 0.06, Math.PI - 0.06);
    ink(c, 10, 0.8);
    c.lineWidth = pen(6.1);
    c.strokeStyle = css(HEIGHTS.rope);
    c.stroke();
  }
  // Its rim, sawn across the grain, and the hollow.
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, top, R, ry, 0, 0, Math.PI * 2);
    },
    { x: x - R, y: top - ry, w: R * 2, h: ry * 2 },
    HEIGHTS.woodLit,
    light,
    { wood: 0, grain: 0.6, line: 2.6, lineAlpha: 1, seed: 22 },
  );
  c.beginPath();
  c.ellipse(x, top + 1, R * 0.78, ry * 0.72, 0, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.woodDeep);
  c.fill();
  ink(c, 2, 0.8);
  if (mochi === "struck") return struckHeap(c, light);
  mochiHeap(c, light, mochi === "stepped");
}

/** The mochi: one soft, heavy heap, a fold where the mallet came down. */
export function mochiHeap(c: Ctx, light: HeightsLight, stepped = false) {
  const heap = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - 66, top + 4);
    p.bezierCurveTo(x - 68, top - 30, x - 36, top - 48, x - 6, top - 42);
    p.bezierCurveTo(x + 24, top - 52, x + 68, top - 30, x + 66, top + 4);
    p.quadraticCurveTo(x, top + 24, x - 66, top + 4);
    p.closePath();
  };
  form(
    c,
    heap,
    { x: x - 68, y: top - 52, w: 136, h: 70 },
    HEIGHTS.cream,
    light,
    {
      grain: 0.12,
      line: 2.4,
      lineAlpha: 1,
      round: 0.8,
    },
  );
  if (stepped) pawPrint(c, x - 4, top - 16, light);
  else {
    c.beginPath();
    c.moveTo(x - 22, top - 32);
    c.quadraticCurveTo(x - 2, top - 18, x + 24, top - 34);
    ink(c, 2.2, 0.45);
  }
  blob(
    c,
    x + light.side * 34,
    top - 30,
    20,
    9,
    mix(HEIGHTS.cream, [255, 255, 255], 0.7),
    0.8,
  );
}

/** The heap as the mallet lands: a hollow in it, the rest pushed up round it. */
function struckHeap(c: Ctx, light: HeightsLight) {
  const heap = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - 63, top + 4);
    p.bezierCurveTo(x - 66, top - 14, x - 58, top - 24, x - 48, top - 22);
    p.bezierCurveTo(x - 40, top - 8, x - 10, top - 6, x - 2, top - 20);
    p.bezierCurveTo(x + 14, top - 42, x + 62, top - 28, x + 62, top + 4);
    p.quadraticCurveTo(x, top + 22, x - 63, top + 4);
    p.closePath();
  };
  form(
    c,
    heap,
    { x: x - 68, y: top - 52, w: 136, h: 70 },
    HEIGHTS.cream,
    light,
    { grain: 0.12, line: 2.4, lineAlpha: 1, round: 0.8 },
  );
  // The hollow's near wall, in its own shade, and its lit lip.
  c.save();
  heap(c);
  c.clip();
  blob(c, x - 25, top - 8, 24, 8, light.fill, 0.4);
  c.restore();
  c.beginPath();
  c.moveTo(x - 46, top - 14);
  c.quadraticCurveTo(x - 25, top + 6, x - 4, top - 13);
  ink(c, 2, 0.4);
}

/** The sawn log Astrabun stands on to reach over its rim. */
export const LOG_BOX = { w: 170, h: 130 } as const;
export function log(c: Ctx, light: HeightsLight) {
  const mid = LOG_BOX.w / 2,
    up = 24,
    down = 112,
    R = 44,
    ry = 12;
  duskShade(c, (s) => groundShade(s, mid, down - 4, 74, 34, light));
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(mid - R, up);
      p.lineTo(mid - R - 2, down - 6);
      p.quadraticCurveTo(mid, down + 12, mid + R + 2, down - 6);
      p.lineTo(mid + R, up);
      p.closePath();
    },
    { x: mid - R - 2, y: up, w: R * 2 + 4, h: down - up + 6 },
    HEIGHTS.wood,
    light,
    { wood: "upright", grain: 0.9, line: 2.6, lineAlpha: 1, seed: 27 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(mid, up, R, ry, 0, 0, Math.PI * 2);
    },
    { x: mid - R, y: up - ry, w: R * 2, h: ry * 2 },
    HEIGHTS.woodLit,
    light,
    { wood: 0, grain: 0.6, line: 2.6, lineAlpha: 1, seed: 28 },
  );
  // Its rings, off centre as a tree grows.
  for (const k of [0.68, 0.4, 0.16]) {
    c.beginPath();
    c.ellipse(mid - 5 * (1 - k), up, R * k, ry * k, 0, 0, Math.PI * 2);
    ink(c, 1.6, 0.35);
  }
}

/** Snoozaku's paw, pressed into the heap: one broad pad and three toes. */
function pawPrint(c: Ctx, x: number, y: number, light: HeightsLight) {
  const dent = mix(HEIGHTS.cream, light.fill, 0.42);
  for (const [dx, dy, rx, ry] of [
    [0, 5, 25, 11],
    [-23, -9, 8, 5],
    [0, -14, 9, 5.5],
    [23, -9, 8, 5],
  ]) {
    c.beginPath();
    c.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = css(dent);
    c.fill();
    ink(c, 1.8, 0.4);
    // The far wall of the dent is in its own shade; the near lip is lit.
    c.save();
    c.clip();
    blob(c, x + dx, y + dy - ry, rx, ry * 0.8, light.fill, 0.35);
    c.restore();
    c.beginPath();
    c.ellipse(x + dx, y + dy + 1.5, rx, ry, 0, 0.35, Math.PI - 0.35);
    c.strokeStyle = css([255, 255, 255], 0.75);
    c.lineWidth = pen(2.4);
    c.stroke();
  }
}
