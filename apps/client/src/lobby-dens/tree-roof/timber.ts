/**
 * The roof's timber, painted: the pen, the wood's grain, the beams and
 * the light on them (geometry.ts says where they lie).
 */
import {
  band,
  css,
  fbm,
  hex,
  mix,
  rng,
  softLight,
  softShade,
  type Ctx,
  type RGB,
} from "../paint-kit";
import { X0, X1, Y0 } from "../kit";
import {
  at,
  BEAM,
  BEAM_BOTTOM,
  BEAM_FOOT,
  BEAM_TOP,
  LIGHT_HOOKS,
  ROOF_RECT,
  TIE,
  type Point,
} from "./geometry";

/** The dens' pen as it comes out painted: thin, warm, dark. */
export const PEN = "#2c190e";
export const PEN_W = 1.4;
export const DARK = hex("#24140b"),
  LIGHT = hex("#ffe6b8");

export function shape(c: Ctx, pts: readonly Point[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}
export function inked(c: Ctx, width = PEN_W, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = PEN;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = "round";
  c.stroke();
  c.restore();
}
/** Paint inside a shape only. */
export function inside(c: Ctx, pts: readonly Point[], paint: () => void) {
  c.save();
  shape(c, pts);
  c.clip();
  paint();
  c.restore();
}

/**
 * A face that runs toward us, from z `far` to `near`, between two of its
 * corners (X, h): filled, its grain running to the eye's point, inked.
 */
export function longFace(
  c: Ctx,
  [Xa, ha]: Point,
  [Xb, hb]: Point,
  far: number,
  near: number,
  tone: RGB,
  seed: number,
  grain = 9,
) {
  const pts = [
    at(Xa, ha, far),
    at(Xb, hb, far),
    at(Xb, hb, near),
    at(Xa, ha, near),
  ];
  shape(c, pts);
  c.fillStyle = css(tone);
  c.fill();
  inside(c, pts, () => {
    const r = rng(seed);
    for (let i = 0; i < grain; i++) {
      const u = (i + 0.2 + r() * 0.6) / grain,
        lit = r() < 0.35;
      c.beginPath();
      for (let k = 0; k <= 40; k++) {
        const z = far + ((near - far) * k) / 40;
        const w = u + (fbm(k / 9, i * 3.1, seed, 2) - 0.5) * 0.22;
        const [x, y] = at(Xa + (Xb - Xa) * w, ha + (hb - ha) * w, z);
        if (k) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.strokeStyle = lit ? css(LIGHT, 0.1) : css(DARK, 0.26 + r() * 0.16);
      c.lineWidth = 0.9 + r() * 0.9;
      c.stroke();
    }
  });
  shape(c, pts);
  inked(c);
}

/** Wavy grain along a level board between y0 and y1. */
export function levelGrain(
  c: Ctx,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  seed: number,
  lines: number,
  strength = 1,
) {
  const r = rng(seed);
  for (let i = 0; i < lines; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.3 + r() * 0.5)) / lines,
      from = x0 + r() * (x1 - x0) * 0.35,
      to = x1 - r() * (x1 - x0) * 0.35;
    c.beginPath();
    for (let x = from; x <= to; x += 12)
      c.lineTo(x, y + (fbm(x / 130, i * 2.3, seed, 2) - 0.5) * (y1 - y0) * 0.5);
    c.strokeStyle =
      r() < 0.3
        ? css(LIGHT, 0.09 * strength)
        : css(DARK, (0.2 + r() * 0.16) * strength);
    c.lineWidth = 0.8 + r() * 0.8;
    c.stroke();
  }
}

const WIDTH = X1 - X0;
/** A level face across the whole room, y0 to y1, lit along its lower lip. */
export function levelFace(
  c: Ctx,
  y0: number,
  y1: number,
  tone: RGB,
  seed: number,
  lines: number,
) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(mix(tone, DARK, 0.3)));
  g.addColorStop(0.55, css(tone));
  g.addColorStop(1, css(mix(tone, LIGHT, 0.12)));
  c.fillStyle = g;
  c.fillRect(X0, y0, WIDTH, y1 - y0);
  // In lengths, so no line runs the whole room.
  for (let x = X0, i = 0; x < X1; x += 430, i++)
    levelGrain(c, x - 60, x + 500, y0 + 2, y1 - 2, seed + i, lines);
  c.beginPath();
  c.moveTo(X0, y0);
  c.lineTo(X1, y0);
  c.moveTo(X0, y1);
  c.lineTo(X1, y1);
  inked(c);
}

/** The top beam on the wall, its underside, and its shade on the planks. */
export function topBeam(c: Ctx, tone: RGB) {
  band(c, X0, BEAM_FOOT, WIDTH, 24, 0, BEAM_FOOT, 0, BEAM_FOOT + 24, [
    [0, "rgba(36,20,11,.5)"],
    [0.4, "rgba(36,20,11,.22)"],
    [1, "rgba(36,20,11,0)"],
  ]);
  c.fillStyle = css(mix(tone, DARK, 0.52));
  c.fillRect(X0, BEAM_BOTTOM, WIDTH, BEAM_FOOT - BEAM_BOTTOM);
  c.beginPath();
  c.moveTo(X0, BEAM_FOOT);
  c.lineTo(X1, BEAM_FOOT);
  inked(c);
  levelFace(c, BEAM_TOP, BEAM_BOTTOM, tone, 500, 4);
  // The lower edge catches the lamps' light.
  c.fillStyle = css(LIGHT, 0.2);
  c.fillRect(X0, BEAM_BOTTOM - 2.4, WIDTH, 1.5);
}

/** The tie beam nearer us, its underside and the face we see. */
export function tieBeam(c: Ctx, tone: RGB) {
  const far = at(0, TIE.bottom, TIE.far)[1],
    near = at(0, TIE.bottom, TIE.near)[1],
    top = at(0, BEAM.top, TIE.near)[1];
  // Its shade on the rafters and boards behind it.
  softShade(c, (s) => s.fillRect(X0, far - 6, WIDTH, 22), 0.42, 16);
  levelFace(c, top, near, mix(tone, DARK, 0.16), 600, 7);
  c.fillStyle = css(mix(tone, DARK, 0.02));
  c.fillRect(X0, near, WIDTH, far - near);
  for (let x = X0, i = 0; x < X1; x += 430, i++)
    levelGrain(c, x - 60, x + 500, near + 2, far - 2, 640 + i, 5);
  c.beginPath();
  for (const y of [near, far]) {
    c.moveTo(X0, y);
    c.lineTo(X1, y);
  }
  inked(c);
  c.fillStyle = css(LIGHT, 0.14);
  c.fillRect(X0, near + 0.8, WIDTH, 1.4);
}

/** The string lights' bulbs (dens/tree.ts lights): they hang at y 138. */
const BULB_GAP = (LIGHT_HOOKS[1] - LIGHT_HOOKS[0]) / 5;
const BULBS = Array.from(
  { length: 10 },
  (_, i) => LIGHT_HOOKS[0] + BULB_GAP * (i + 0.5),
);
/**
 * The room's light on the roof, over everything painted: the lamps warm the
 * beam and the first boards, the window's light comes up off the floor at
 * the left, the corner over the wall and the near end lie in shade.
 */
export function roofLight(c: Ctx) {
  const { x, y, w } = ROOF_RECT;
  // Nearer us, under the top bar's words, the roof is darker and quieter.
  band(c, x, y, w, 80 - y, 0, 80, 0, Y0, [
    [0, "rgba(28,15,8,0)"],
    [0.07, "rgba(28,15,8,.2)"],
    [0.13, "rgba(28,15,8,.4)"],
    [0.24, "rgba(28,15,8,.5)"],
    [1, "rgba(28,15,8,.62)"],
  ]);
  for (const [a, b] of [
    [420, X0],
    [1150, X1],
  ])
    band(c, x, y, w, BEAM_FOOT - y, a, 0, b, 0, [
      [0, "rgba(28,15,8,0)"],
      [1, "rgba(28,15,8,.34)"],
    ]);
  const lamp = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    alpha: number,
    blur: number,
  ) =>
    softLight(
      c,
      (s) => {
        s.beginPath();
        s.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        s.fill();
      },
      alpha,
      blur,
      "255,206,130",
    );
  c.save();
  c.beginPath();
  c.rect(x, y, w, BEAM_FOOT - y);
  c.clip();
  lamp(700, 74, 330, 20, 0.2, 60);
  lamp(480, 60, 150, 26, 0.14, 60);
  for (const b of BULBS) lamp(b, 110, 15, 6, 0.3, 24);
  c.restore();
}
