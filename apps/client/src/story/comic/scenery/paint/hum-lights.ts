/**
 * The Hum as every "Previously" shows it (hum-so-far.ts): a thread across a
 * night sky and the seven Keepers' lights on it, beads of glass.
 *
 * - `hum-sky`: the sky, and the thread where it comes from and goes to;
 * - `hum-light-1` to `-7`: a Keeper out of tune: its bead dull and
 *   cracked, the thread through it all kinks;
 * - `-tuned`: back in tune: it burns in its element's colour, rayed like a
 *   star, and the thread runs through it in one smooth wave. So a tuned one
 *   is told by its shape as much as by its colour.
 */
import { FRAME } from "../vale-frame";
import {
  KEEPER_LIGHTS,
  lightAt,
  lightBox,
  lightPicture,
  threadAt,
} from "../hum-lights";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

/**
 * Each Keeper's element, in its token's colour (ui/tokens.css --el-*;
 * tests/unit/story-hum-lights.test.ts holds the two together).
 */
export const LIGHT_COLOURS: readonly (readonly [string, string])[] = [
  ["earth", "#c8955a"],
  ["water", "#4fb3ff"],
  ["shadow", "#8a6bff"],
  ["psychic", "#c47dff"],
  ["light", "#fff1a8"],
  ["fire", "#ff7a45"],
  ["electric", "#ffd84a"],
];

/** The night, from overhead down; the mist the thread runs through. */
const NIGHT = ["#171443", "#231d55", "#33264f"].map(hex),
  MIST: RGB = hex("#5a4a92"),
  STAR: RGB = hex("#efe9ff");
/** A bead with nobody singing in it; its shine; the caps of a tuned one. */
const DULL: RGB = hex("#5d5786"),
  DUST: RGB = hex("#2c284e"),
  SHINE: RGB = hex("#c9c2ee"),
  SILK: RGB = hex("#f6eeda"),
  BRASS: RGB = hex("#c58f45");
/** A bead's radius. */
const R = 47;
/** The thread, in pen widths (brush.ts pen()). */
const LINE = 5;
/** How much larger the finished lights are than they are drawn here. */
const LARGER = 1.22;

/** Paints a bead about its middle, `LARGER`. */
function bead(
  c: Ctx,
  i: number,
  paint: (c: Ctx, x: number, y: number, i: number) => void,
) {
  const { x, y } = lightAt(i);
  c.save();
  c.translate(x, y);
  c.scale(LARGER, LARGER);
  paint(c, 0, 0, i);
  c.restore();
}

/** The thread through one box: `off(t)` px from its line, t from 0 to 1. */
function thread(
  c: Ctx,
  x0: number,
  x1: number,
  off: (t: number) => number,
  steps = 60,
) {
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      x = x0 + (x1 - x0) * t,
      y = threadAt(x) + off(t);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.lineCap = "round";
  c.lineJoin = "round";
}

/** Strokes the path `w` pen widths wide: the thread, a wick, a crack. */
function line(c: Ctx, w: number, colour: string) {
  c.lineWidth = pen(w);
  c.strokeStyle = colour;
  c.stroke();
}

function sky(c: Ctx) {
  const { w, h } = FRAME;
  const night = c.createLinearGradient(0, 0, 0, h);
  NIGHT.forEach((col, i) =>
    night.addColorStop(i / (NIGHT.length - 1), css(col)),
  );
  c.fillStyle = night;
  c.fillRect(0, 0, w, h);
  // Mist along the thread, thinning away from it.
  texture(c, 0, 0, w, h, 5, (x, y) => {
    const near = clamp01(1 - Math.abs(y - threadAt(x)) / 330);
    return [...MIST, clamp01(fbm(x / 520, y / 120, 44, 4) - 0.36) * near * 210];
  });
  const r = rng(309);
  for (let i = 0; i < 210; i++) {
    const x = r() * w,
      y = r() * h * 0.9,
      size = r() ** 5;
    bloom(c, x, y, 2.2 + size * 7, 2.2 + size * 7, STAR, 0.45 + r() * 0.5);
  }
  const first = lightBox(0).x,
    last = lightBox(KEEPER_LIGHTS - 1);
  for (const [x0, x1] of [
    [0, first],
    [last.x + last.w, w],
  ]) {
    thread(c, x0, x1, () => 0);
    line(c, LINE, css(DULL, 0.75));
  }
}

/** The little cap a bead hangs on the thread by, either side. */
function caps(c: Ctx, x: number, y: number, col: RGB) {
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(x + side * (R - 2), y, 7, 13, 0, 0, Math.PI * 2);
    c.fillStyle = css(side < 0 ? tone(col, 0.25) : tone(col, -0.25));
    c.fill();
    ink(c, 2, 0.8);
  }
}

function dull(c: Ctx, i: number) {
  const { x: x0, w } = lightBox(i);
  // Kinked, worst at the bead, and joined to its neighbours at the edges.
  thread(
    c,
    x0,
    x0 + w,
    (t) => {
      const k = Math.round(t * 14);
      return (
        (k % 2 ? 1 : -1) *
        (10 + hash01(k, i + 3) * 20) *
        clamp01(Math.sin(t * Math.PI) * 1.5)
      );
    },
    14,
  );
  line(c, LINE, css(DULL, 0.85));
  bead(c, i, dullGlass);
}

/** Nobody home: a wick with no flame, a crack across the glass. */
function dullGlass(c: Ctx, x: number, y: number, i: number) {
  const glass = c.createRadialGradient(x - 16, y - 18, 4, x, y, R);
  glass.addColorStop(0, css(mix(DULL, SHINE, 0.35)));
  glass.addColorStop(0.55, css(DULL));
  glass.addColorStop(1, css(DUST));
  c.beginPath();
  c.arc(x, y, R, 0, Math.PI * 2);
  c.fillStyle = glass;
  c.fill();
  ink(c, 3, 0.85);
  c.beginPath();
  c.moveTo(x, y + 26);
  c.quadraticCurveTo(x + 5, y + 14, x - 2, y + 5);
  line(c, 3.4, css(DUST));
  c.save();
  c.translate(x, y);
  c.rotate(hash01(i, 8) * 1.5 - 0.5);
  c.beginPath();
  c.moveTo(34, -30);
  c.lineTo(17, -17);
  c.lineTo(24, -6);
  c.lineTo(7, 4);
  c.moveTo(17, -17);
  c.lineTo(3, -22);
  line(c, 2, css(SHINE, 0.85));
  c.restore();
  bloom(c, x - 19, y - 22, 11, 8, SHINE, 0.55);
  caps(c, x, y, DULL);
}

/** A star's ray from the bead: long, and to nothing at its end. */
function ray(c: Ctx, x: number, y: number, a: number, len: number, col: RGB) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const g = c.createLinearGradient(R - 2, 0, R + len, 0);
  g.addColorStop(0, css(mix(col, SILK, 0.55), 0.95));
  g.addColorStop(1, css(col, 0));
  c.beginPath();
  c.moveTo(R - 2, -5);
  c.quadraticCurveTo(R + len * 0.4, -1, R + len, 0);
  c.quadraticCurveTo(R + len * 0.4, 1, R - 2, 5);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.restore();
}

function tuned(c: Ctx, i: number) {
  const { x: x0, w } = lightBox(i),
    col = colourOf(i);
  bead(c, i, glow);
  const wave = (t: number) =>
    Math.sin(t * Math.PI * 4) * 11 * Math.sin(t * Math.PI);
  thread(c, x0, x0 + w, wave);
  line(c, LINE * 2, css(col, 0.45));
  thread(c, x0, x0 + w, wave);
  line(c, LINE, css(mix(col, SILK, 0.78)));
  bead(c, i, burning);
}

const colourOf = (i: number) => hex(LIGHT_COLOURS[i][1]);

/** Its element's light on the night round it. */
function glow(c: Ctx, x: number, y: number, i: number) {
  const col = colourOf(i);
  bloom(c, x, y, 120, 120, col, 0.34);
  bloom(c, x, y, 94, 94, col, 0.36);
  bloom(c, x, y, 72, 72, mix(col, SILK, 0.4), 0.45);
}

/** Its rays, its glass, the flame in it, and sparks off it. */
function burning(c: Ctx, x: number, y: number, i: number) {
  const col = colourOf(i);
  for (let k = 0; k < 8; k++)
    ray(c, x, y, (k * Math.PI) / 4 + Math.PI / 8, k % 2 ? 44 : 64, col);
  const glass = c.createRadialGradient(x, y + 6, 3, x, y, R);
  glass.addColorStop(0, css([255, 255, 250]));
  glass.addColorStop(0.3, css(mix(col, SILK, 0.75)));
  glass.addColorStop(0.72, css(mix(col, SILK, 0.12)));
  glass.addColorStop(1, css(tone(col, -0.28)));
  c.beginPath();
  c.arc(x, y, R, 0, Math.PI * 2);
  c.fillStyle = glass;
  c.fill();
  ink(c, 3, 0.85);
  // The flame in it, and the glass's own shine.
  c.beginPath();
  c.moveTo(x + 1, y - 25);
  c.bezierCurveTo(x + 5, y - 9, x + 17, y + 2, x, y + 22);
  c.bezierCurveTo(x - 17, y + 2, x - 6, y - 8, x + 1, y - 25);
  c.fillStyle = css([255, 255, 255], 0.92);
  c.fill();
  c.beginPath();
  c.ellipse(x - 23, y - 22, 9, 5.5, -0.75, 0, Math.PI * 2);
  c.fillStyle = css([255, 255, 255], 0.85);
  c.fill();
  caps(c, x, y, BRASS);
  const r = rng(i + 90);
  for (let k = 0; k < 7; k++) {
    const a = r() * Math.PI * 2,
      d = 66 + r() * 36;
    bloom(
      c,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d,
      5,
      5,
      mix(col, SILK, 0.7),
      0.95,
    );
  }
}

const cut = (i: number, paint: (c: Ctx, i: number) => void): ScenePicture => {
  const box = lightBox(i);
  return {
    w: box.w,
    h: box.h,
    paint(c) {
      c.save();
      c.translate(-box.x, -box.y);
      paint(c, i);
      c.restore();
    },
  };
};

const lights = Array.from({ length: KEEPER_LIGHTS }, (_, i) => [
  [lightPicture(i, false), cut(i, dull)] as const,
  [lightPicture(i, true), cut(i, tuned)] as const,
]).flat();

export const HUM_SET: ScenerySet = {
  id: "hum-lights",
  pictures: {
    "hum-sky": {
      w: FRAME.w,
      h: FRAME.h,
      scale: DEN_SCALE,
      opaque: true,
      paint: sky,
    },
    ...Object.fromEntries(lights),
  },
};
