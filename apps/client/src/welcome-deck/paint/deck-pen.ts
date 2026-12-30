/**
 * The welcome deck's drawing kit: Dozy Heights' solid forms (its grain, its
 * one sun, the dens' pen) in deck units, so a painter writes the same
 * numbers as layout.ts. `y` is `up`, from the bottom of the screen.
 */
import { FRAME } from "../../story/comic/scenery/vale-frame";
import {
  css,
  ink,
  pen,
  type Ctx,
  type RGB,
} from "../../story/comic/scenery/paint/brush";
import {
  duskShade,
  form,
  type FormLook,
} from "../../story/comic/scenery/paint/heights-form";
import {
  DAWN,
  HEIGHTS,
  lit,
} from "../../story/comic/scenery/paint/heights-light";

/** Frame units a deck unit: the frame's height is a phone screen's. */
export const UNIT = FRAME.h / 390;
/** A place on the deck, in the frame the scenery's painters draw to. */
export const px = (x: number) => FRAME.w / 2 + x * UNIT;
export const py = (up: number) => FRAME.h - up * UNIT;
/** The same light on everything aboard: the sun low on the right. */
export const LIGHT = { ...DAWN, lamps: 0.8 };
export const C = HEIGHTS;

export type P = readonly [x: number, up: number];
type Path = (c: Ctx) => void;

/** Any closed shape: `box` is what the light runs across. */
export function shape(
  c: Ctx,
  path: Path,
  [x, up, w, h]: readonly [number, number, number, number],
  col: RGB,
  look: FormLook = {},
) {
  form(
    c,
    path,
    { x: px(x), y: py(up + h), w: w * UNIT, h: h * UNIT },
    col,
    LIGHT,
    look,
  );
}
/** A board or a box face, its foot at `up`. */
export const slab = (
  c: Ctx,
  x: number,
  up: number,
  w: number,
  h: number,
  col: RGB,
  look: FormLook = {},
  r = 1.4,
) =>
  shape(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(px(x), py(up + h), w * UNIT, h * UNIT, r * UNIT);
    },
    [x, up, w, h],
    col,
    look,
  );
/** An oval round (x, up). */
export const oval = (
  c: Ctx,
  x: number,
  up: number,
  rx: number,
  ry: number,
  col: RGB,
  look: FormLook = {},
) =>
  shape(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(px(x), py(up), rx * UNIT, ry * UNIT, 0, 0, Math.PI * 2);
    },
    [x - rx, up - ry, rx * 2, ry * 2],
    col,
    look,
  );
/** A shape through points; a third pair before a point bends its side. */
export function bent(
  c: Ctx,
  from: P,
  sides: readonly (readonly [P] | readonly [P, P])[],
  col: RGB,
  look: FormLook = {},
) {
  const all = [from, ...sides.flat()];
  const xs = all.map(([x]) => x),
    ups = all.map(([, up]) => up);
  const x = Math.min(...xs),
    up = Math.min(...ups);
  shape(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(px(from[0]), py(from[1]));
      for (const side of sides)
        if (side.length === 1) p.lineTo(px(side[0][0]), py(side[0][1]));
        else
          p.quadraticCurveTo(
            px(side[0][0]),
            py(side[0][1]),
            px(side[1][0]),
            py(side[1][1]),
          );
      p.closePath();
    },
    [x, up, Math.max(...xs) - x, Math.max(...ups) - up],
    col,
    look,
  );
}
/** An inked line, `w` den units thick. */
export function line(c: Ctx, pts: readonly P[], w = 2, alpha = 0.6) {
  trail(c, pts);
  ink(c, w, alpha);
}
function trail(c: Ctx, pts: readonly P[]) {
  c.beginPath();
  pts.forEach(([x, up], i) =>
    i ? c.lineTo(px(x), py(up)) : c.moveTo(px(x), py(up)),
  );
}
/** A cord through points: an inked edge and a lit middle. */
export function cord(c: Ctx, pts: readonly P[], w: number, col: RGB = C.rope) {
  c.lineCap = c.lineJoin = "round";
  trail(c, pts);
  ink(c, w + 2.6, 0.8);
  for (const [k, light] of [
    [1, -0.3],
    [0.5, 0.35],
  ] as const) {
    trail(c, pts);
    c.lineWidth = pen(w * k);
    c.strokeStyle = css(lit(col, light, LIGHT));
    c.stroke();
  }
}
/** Points along a hanging curve between two ends. */
export const sag = (a: P, b: P, drop: number, n = 24): P[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - drop * 4 * t * (1 - t),
    ];
  });
/** The shade a thing leaves on the boards round its foot. */
export const footShade = (c: Ctx, x: number, up: number, rx: number) =>
  duskShade(c, (s) => {
    s.beginPath();
    s.ellipse(
      px(x - rx * 0.12),
      py(up),
      rx * 1.12 * UNIT,
      rx * 0.2 * UNIT,
      0,
      0,
      Math.PI * 2,
    );
    s.fill();
  });
/** A small gleam on metal or glass. */
export function gleam(c: Ctx, pts: readonly P[], w = 2, alpha = 0.75) {
  c.lineCap = "round";
  trail(c, pts);
  c.lineWidth = pen(w);
  c.strokeStyle = css(C.lampCore, alpha);
  c.stroke();
}
/** Studs or nails. */
export function studs(c: Ctx, at: readonly P[], r = 0.9, col: RGB = C.gold) {
  for (const [x, up] of at)
    oval(c, x, up, r, r, col, { line: 1.4, grain: 0, round: 0.8 });
}
