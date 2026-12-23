import type { AuraStage } from "../../apps/client/src/skins/auras/aura-kit";
import { TRIANGLES } from "../../apps/client/src/skins/auras/aura-kit";
import { drawShopAura } from "../../apps/client/src/skins/auras";

/*
 * An aura painted as a match paints it, from its triangles, and softened as
 * an eye sees it: enough to tell a thing that moves from one that flips.
 */

/** Pixels an aura unit. */
const SCALE = 2;
/** The picture's size and the floor's middle in it, in pixels. */
const WIDE = 304,
  HIGH = 280,
  MID = { x: 152, y: 190 };
/** A soft spot is the mean of four squares this wide, in pixels. */
const SQUARE = 4;
/** What lies behind: neither light nor dark. */
const GROUND = 170;

/** Where in each pixel to look, across and down: scattered, or an edge would
 *  pass a whole line of them at once. The same on every run. */
const SPOTS = Float32Array.from(
  { length: WIDE * HIGH * 2 },
  (_, i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1,
);

/** A corner's paint: red, green, blue and how strong it is. */
type Paint = readonly [number, number, number, number];
const paintOf = (color: number, alpha: number): Paint => [
  (color >> 16) & 255,
  (color >> 8) & 255,
  color & 255,
  alpha,
];

/** A Graphics that paints its triangles, blends between corners and all. */
function painter(pixels: Float32Array) {
  let [p0, p1, p2] = Array.from({ length: 3 }, () => paintOf(0, 1));
  const triangle = (...at: number[]) => {
    const [x0, y0, x1, y1, x2, y2] = at.map(
      (v, i) => v * SCALE + (i % 2 ? MID.y : MID.x),
    );
    const whole = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (Math.abs(whole) < 1e-9) return g;
    const top = Math.max(0, Math.floor(Math.min(y0, y1, y2))),
      bottom = Math.min(HIGH, Math.ceil(Math.max(y0, y1, y2))),
      left = Math.max(0, Math.floor(Math.min(x0, x1, x2))),
      right = Math.min(WIDE, Math.ceil(Math.max(x0, x1, x2)));
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++) {
        const pixel = y * WIDE + x,
          dx = x + SPOTS[pixel * 2] - x2,
          dy = y + SPOTS[pixel * 2 + 1] - y2,
          u = ((y1 - y2) * dx + (x2 - x1) * dy) / whole,
          v = ((y2 - y0) * dx + (x0 - x2) * dy) / whole,
          w = 1 - u - v;
        if (u < 0 || v < 0 || w < 0) continue;
        const alpha = p0[3] * u + p1[3] * v + p2[3] * w,
          i = pixel * 3;
        for (let k = 0; k < 3; k++)
          pixels[i + k] +=
            (p0[k] * u + p1[k] * v + p2[k] * w - pixels[i + k]) * alpha;
      }
    return g;
  };
  const g: Record<string, unknown> = {
    ...TRIANGLES,
    fillStyle(color: number, alpha = 1) {
      p0 = p1 = p2 = paintOf(color, alpha);
      return g;
    },
    fillGradientStyle(...tones: number[]) {
      [p0, p1, p2] = [0, 1, 2].map((i) => paintOf(tones[i], tones[4 + i]));
      return g;
    },
    fillTriangle: triangle,
    fillEllipse(x: number, y: number, w: number, h: number, n = 32) {
      const corner = (i: number) => {
        const a = (i / n) * Math.PI * 2;
        return [x + (Math.cos(a) * w) / 2, y + (Math.sin(a) * h) / 2];
      };
      for (let i = 2; i < n; i++)
        triangle(...corner(0), ...corner(i - 1), ...corner(i));
      return g;
    },
  };
  return g as unknown as AuraStage["back"];
}

/** An aura at `t` ms, as soft spots: three colors each. */
function softPicture(id: string, t: number, flat: number) {
  const pixels = new Float32Array(WIDE * HIGH * 3).fill(GROUND),
    g = painter(pixels);
  drawShopAura(id, {
    back: g,
    front: g,
    x: 0,
    y: 0,
    t,
    reduced: false,
    flat,
    lavish: true,
  });
  const [wide, high] = [WIDE / SQUARE, HIGH / SQUARE],
    squares = new Float32Array(wide * high * 3),
    soft = new Float32Array(squares.length);
  for (let y = 0, i = 0; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++) {
      const square =
        (Math.floor(y / SQUARE) * wide + Math.floor(x / SQUARE)) * 3;
      for (let k = 0; k < 3; k++, i++)
        squares[square + k] += pixels[i] / SQUARE ** 2;
    }
  for (let y = 0; y < high - 1; y++)
    for (let x = 0; x < wide - 1; x++)
      for (let k = 0; k < 3; k++) {
        const i = (y * wide + x) * 3 + k,
          under = i + wide * 3;
        soft[i] =
          (squares[i] + squares[i + 3] + squares[under] + squares[under + 3]) /
          4;
      }
  return soft;
}

/** The most any soft spot's color changes between two pictures, of 255. */
function change(one: Float32Array, other: Float32Array) {
  let most = 0;
  for (let i = 0; i < one.length; i += 3) {
    let sum = 0;
    for (let k = i; k < i + 3; k++) sum += Math.abs(one[k] - other[k]);
    most = Math.max(most, sum / 3);
  }
  return most;
}

/** Milliseconds from one picture to the next, and the least they are told
 *  apart by. */
const STEP = 48,
  LEAST = 0.75;
/** A change as big as this can be seen, of 255. */
const SEEN = 18;

/**
 * When, in its first `ms`, some of an aura changes at once. What moves
 * changes less the shorter you look; what flips changes as much in no time.
 * So every change is followed down to the moment it happens in.
 */
export function flips(id: string, flat: number, ms: number) {
  const at = (t: number) => softPicture(id, t, flat);
  const found: { at: number; by: number }[] = [];
  const follow = (
    from: number,
    to: number,
    one: Float32Array,
    other: Float32Array,
  ) => {
    const by = change(one, other);
    if (by < SEEN) return;
    if (to - from <= LEAST) {
      found.push({ at: Math.round(to), by: Math.round(by) });
      return;
    }
    const middle = (from + to) / 2,
      between = at(middle);
    follow(from, middle, one, between);
    follow(middle, to, between, other);
  };
  let last = at(0);
  for (let t = STEP; t <= ms; t += STEP) {
    const next = at(t);
    follow(t - STEP, t, last, next);
    last = next;
  }
  return found;
}
