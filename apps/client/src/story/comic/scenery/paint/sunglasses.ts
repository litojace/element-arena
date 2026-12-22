/**
 * The Promenade's free sunglasses: a pair, a pair standing on a counter
 * with its shade, and a wicker basket heaped with them.
 */
import {
  castShade,
  css,
  grain,
  hex,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";
import { inkAt } from "./promenade-view";

/** The glass, from its top to its foot. */
const GLASS = { top: hex("#2b2230"), foot: hex("#6a5468") };

const FRAMES: readonly RGB[] = [
  PROM.gold,
  PROM.curtains[0],
  PROM.curtains[3],
  PROM.marbleLit,
  PROM.curtains[2],
  PROM.bronzeDeep,
  PROM.curtains[5],
];
/** A frame's colour, by its pair's number. */
export const frameOf = (kind: number) => FRAMES[kind % FRAMES.length];
/** Every third pair is a cat's-eye; the rest are round, some of them big. */
const isCatEye = (kind: number) => kind % 3 === 1;
/** A lens's half width and height, in a pair `w` wide. */
export const lensSize = (w: number, kind: number) => ({
  rx: w * 0.225,
  ry: w * (kind % 3 === 0 ? 0.17 : 0.2),
});

interface Lens {
  cx: number;
  /** The side its outer corner is on: -1 left, 1 right. */
  k: number;
  rx: number;
  ry: number;
  kind: number;
  /** How dark the glass is, 1 opaque (eyes behind it show a little under 1). */
  dark?: number;
}
/** One lens in its rim. */
export function lens(
  c: Ctx,
  s: number,
  { cx, k, rx, ry, kind, dark = 1 }: Lens,
) {
  const rim = frameOf(kind);
  const outline = (grow: number) => {
    if (isCatEye(kind)) {
      // Hearts would be a joke of their own; these are cat's-eyes.
      c.moveTo(cx - k * rx * grow, -ry * 0.5 * grow);
      c.quadraticCurveTo(
        cx,
        -ry * 1.1 * grow,
        cx + k * rx * 1.22 * grow,
        -ry * 1.12 * grow,
      );
      c.quadraticCurveTo(
        cx + k * rx * 1.1 * grow,
        ry * 0.7 * grow,
        cx,
        ry * 0.95 * grow,
      );
      c.quadraticCurveTo(
        cx - k * rx * 0.95 * grow,
        ry * 0.8 * grow,
        cx - k * rx * grow,
        -ry * 0.5 * grow,
      );
    } else c.ellipse(cx, 0, rx * grow, ry * grow, 0, 0, TAU);
    c.closePath();
  };
  c.beginPath();
  outline(1.18);
  // See-through glass has no rim behind it.
  if (dark < 1) outline(0.9);
  // The rim is a round tube: lit on top, its underside in shade.
  const tube = c.createLinearGradient(0, -ry * 1.2, 0, ry * 1.2);
  tube.addColorStop(0, css(mix(rim, PROM.white, 0.6)));
  tube.addColorStop(0.35, css(rim));
  tube.addColorStop(1, css(tone(rim, -0.36)));
  c.fillStyle = tube;
  c.fill("evenodd");
  c.beginPath();
  outline(1.18);
  inkAt(c, s, 1.7);
  c.beginPath();
  outline(0.9);
  const g = c.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, css(GLASS.top, dark));
  g.addColorStop(1, css(GLASS.foot, dark));
  c.fillStyle = g;
  c.fill();
  inkAt(c, s, 1.2);
  trace(c, [
    [cx - rx * 0.5, -ry * 0.55],
    [cx - rx * 0.1, -ry * 0.62],
    [cx - rx * 0.42, ry * 0.4],
    [cx - rx * 0.68, ry * 0.2],
  ]);
  c.fillStyle = css(PROM.white, 0.42);
  c.fill();
}

/** The bridge between a pair's lenses. */
export function bridge(c: Ctx, s: number, w: number, kind: number) {
  const { ry } = lensSize(w, kind);
  c.beginPath();
  c.moveTo(-w * 0.07, -ry * 0.25);
  c.quadraticCurveTo(0, -ry * 0.62, w * 0.07, -ry * 0.25);
  c.lineTo(w * 0.07, -ry * 0.02);
  c.quadraticCurveTo(0, -ry * 0.36, -w * 0.07, -ry * 0.02);
  c.closePath();
  c.fillStyle = css(frameOf(kind));
  c.fill();
  inkAt(c, s, 1.4);
}

/** A pair of sunglasses `w` wide, its middle at (x, y), turned by `turn`. */
export function sunglasses(
  c: Ctx,
  s: number,
  o: { x: number; y: number; w: number; turn?: number; kind: number },
) {
  const { x, y, w, turn = 0, kind } = o;
  const { rx, ry } = lensSize(w, kind);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  // The arms, folded behind.
  for (const k of [-1, 1]) {
    trace(c, [
      [k * w * 0.5, -ry * 0.5],
      [k * w * 0.06, ry * 0.75],
      [k * w * 0.06, ry * 0.95],
      [k * w * 0.52, -ry * 0.16],
    ]);
    c.fillStyle = css(tone(frameOf(kind), -0.3));
    c.fill();
    inkAt(c, s, 1.2);
  }
  for (const k of [-1, 1]) lens(c, s, { cx: k * w * 0.26, k, rx, ry, kind });
  bridge(c, s, w, kind);
  c.restore();
}

/** A round wicker basket `w` wide standing at (x, y), heaped with pairs. */
export function basket(c: Ctx, s: number, x: number, y: number, w: number) {
  const mouth = { y: y - w * 0.5, rx: w * 0.55, ry: w * 0.075 };
  c.beginPath();
  c.ellipse(x, mouth.y, mouth.rx, mouth.ry, 0, 0, TAU);
  c.fillStyle = css(tone(PROM.woodDeep, -0.35));
  c.fill();
  inkAt(c, s, 1.9);
  const r = rng(17);
  for (let i = 0; i < 9; i++)
    sunglasses(c, s, {
      x: x + (r() - 0.5) * w * 0.66,
      y: y - w * 0.5 - r() * w * 0.2,
      w: w * 0.46,
      turn: (r() - 0.5) * 1.3,
      kind: i,
    });
  const body = () => {
    c.beginPath();
    c.moveTo(x - w * 0.42, y - w * 0.02);
    c.quadraticCurveTo(x, y + w * 0.05, x + w * 0.42, y - w * 0.02);
    c.lineTo(x + w * 0.52, mouth.y);
    c.ellipse(x, mouth.y, w * 0.52, mouth.ry, 0, 0, Math.PI);
    c.closePath();
  };
  body();
  grain(
    c,
    { x: x - w * 0.55, y: y - w * 0.5, w: w * 1.1, h: w * 0.56 },
    Math.max(0.7, 1 / s),
    (px, py) => {
      const step = w * 0.075;
      const row = Math.floor((py - y) / step),
        u = (px - x) / (w * 0.5);
      const cell = (px / (step * 1.9) + (row % 2) * 0.5) % 1;
      const f = ((cell % 1) + 1) % 1;
      let col = tone(PROM.wood, 0.24 - Math.abs(f - 0.5) * 0.7);
      if ((((py - y) / step) % 1) + 1 < 0.16) col = tone(col, -0.4);
      // Round: brightest left of its middle, both sides turning away.
      col = tone(col, 0.14 - (u + 0.24) ** 2 * 0.52);
      return [...col, 255];
    },
  );
  body();
  inkAt(c, s, 2);
  // The rolled rim, its near half before the heap.
  const rim = () => {
    c.beginPath();
    c.ellipse(x, mouth.y, mouth.rx, mouth.ry, 0, 0, Math.PI);
    c.ellipse(x, mouth.y + w * 0.055, mouth.rx, mouth.ry, 0, Math.PI, 0, true);
    c.closePath();
  };
  const g = c.createLinearGradient(x - mouth.rx, 0, x + mouth.rx, 0);
  g.addColorStop(0, css(tone(PROM.wood, 0.1)));
  g.addColorStop(0.35, css(tone(PROM.wood, 0.5)));
  g.addColorStop(1, css(tone(PROM.wood, -0.2)));
  rim();
  c.fillStyle = g;
  c.fill();
  inkAt(c, s, 1.8);
}

/** A pair standing on a counter: its lenses' feet touch the wood at `foot`. */
export interface StandingPair {
  x: number;
  foot: number;
  w: number;
  kind: number;
  turn: number;
}
/** How far under a pair's middle its rims reach (sunglasses' own sizes). */
const lensDrop = ({ w, kind }: StandingPair) =>
  w * (kind % 3 === 0 ? 0.17 : 0.2) * (kind % 3 === 1 ? 1 : 1.18);
export const standingPair = (c: Ctx, s: number, p: StandingPair) =>
  sunglasses(c, s, { ...p, y: p.foot - lensDrop(p) });

/** A pair's shade: tight and dark at each lens's foot, soft toward us. */
export function pairShade(c: Ctx, { x, foot, w }: StandingPair) {
  const feet = [-1, 1].map((k) => x + k * w * 0.26),
    k = w / 146;
  for (const [dy, rx, ry, blur] of [
    [9, 46, 9, 9],
    [1, 24, 4, 3],
  ] as const)
    castShade(
      c,
      (g) => {
        for (const at of feet) {
          g.beginPath();
          g.ellipse(at, foot + dy * k, rx * k, ry * k, 0, 0, TAU);
          g.fill();
        }
      },
      blur * k,
    );
}
export function basketShade(c: Ctx, x: number, y: number, w: number) {
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 6, y + 3, w * 0.54, 11, 0, 0, TAU);
      g.fill();
    },
    8,
  );
}
