import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { hash, type G } from "../fx-kits";
import type { CloudLook } from "./thundercloud";

/**
 * A storm cloud: a few great billows and small ones on their rims, melting
 * into one dark belly that sags unevenly and frays into wisps and far rain.
 * What it is made of is a `CloudShape`; this only draws one.
 *
 * A billow is lit from the upper left and open below: its foot has the tone
 * the cloud has at that height, so an edge shows only where one billow stands
 * before another, never as a ring round each.
 */

/** One billow, 1 the cloud's half width: where, how wide and how high. */
export interface Billow {
  x: number;
  y: number;
  r: number;
  /** Its height for its width. */
  flat?: number;
  /** How light its lit side is: 0 the deepest tone, 1 the lightest. */
  light: number;
  /** Small ones on its rim, and which way they face (radians, -PI/2 up). */
  knobs?: number;
  faces?: number;
}
/** One sag of the belly: all of them are one mass, in one tone. */
export type Sag = Pick<Billow, "x" | "y" | "r" | "flat">;
/** A torn wisp: its root, how far it reaches across and down, how thick. */
export interface Wisp {
  x: number;
  y: number;
  across: number;
  down: number;
  thick: number;
}
/** A strand of far rain out of the belly: its root and its length. */
export interface Strand {
  x: number;
  y: number;
  long: number;
}
export interface CloudShape {
  /** Its colours from the deepest shade to full light. */
  tones: readonly number[];
  /** The dark line round its billows, how many px wide. */
  line: number;
  /** Back to front. */
  billows: readonly Billow[];
  belly: readonly Sag[];
  wisps: readonly Wisp[];
  strands: readonly Strand[];
}

const INK = 0x14122b;
/** Lightning seen through cloud: violet where it is thick, then nearly white. */
const HAZE = 0xa98bf2,
  LIGHT = 0xfff0b8;
/** From where in the cloud its lightning shines, and how far. */
const HEART = -0.02,
  SHINES = 0.62;

const toneAt = (tones: readonly number[], light: number) => {
  const at = Math.min(0.9999, Math.max(0, light)) * (tones.length - 1),
    i = Math.floor(at);
  return mixColour(tones[i]!, tones[i + 1]!, at - i);
};
/** How light the cloud is at a height where no light falls on it. */
const shadeAt = (y: number) =>
  0.1 + 0.3 * Math.min(1, Math.max(0, (0.08 - y) / 0.55));

/** From a billow's foot to its light: how big, and how far to that light. */
const STEPS = [
    [1, 0],
    [0.9, 0.32],
    [0.77, 0.6],
    [0.62, 0.83],
    [0.45, 1],
  ] as const,
  FEW = [
    [1, 0],
    [0.8, 0.62],
  ] as const;

/** One round of a billow, from the billow's middle, 1 its radius. */
interface Bump {
  x: number;
  y: number;
  r: number;
}
const bumpsOf = new WeakMap<CloudShape, Bump[][]>();
/** What each billow is rounded out of: itself and its small ones. */
function bumps(shape: CloudShape): Bump[][] {
  let all = bumpsOf.get(shape);
  if (all) return all;
  all = shape.billows.map(({ knobs = 0, faces = -Math.PI * 0.6 }, of) => [
    { x: 0, y: 0, r: 1 },
    ...Array.from({ length: knobs }, (_, i) => {
      const seed = of * 17 + i,
        share = knobs > 1 ? i / (knobs - 1) - 0.5 : 0,
        a = faces + share * 2.7 + (hash(seed) - 0.5) * 0.5,
        // From a pebble to nearly half of it, big and small by turns.
        r = 0.16 + 0.32 * hash(seed + 0.4) ** 1.2,
        out = 1.08 - r * 0.6;
      return { x: Math.cos(a) * out, y: Math.sin(a) * out, r };
    }),
  ]);
  bumpsOf.set(shape, all);
  return all;
}

/** The cloud with the middle of its belly at (x, y). */
export function stormCloud(
  g: G,
  x: number,
  y: number,
  look: CloudLook,
  shape: CloudShape,
) {
  const {
    wide,
    heap,
    charge,
    apart,
    alpha,
    time,
    rich = true,
    root = 0,
  } = look;
  if (alpha <= 0.01 || heap <= 0) return;
  const spread = 0.55 + 0.45 * heap;
  /** How a part is now: each in its own time and way, up and outward. */
  const partNow = (i: number) => {
    const gone = smoothstep(
      0.4 * hash(i * 3 + 1),
      0.6 + 0.4 * hash(i * 5),
      apart,
    );
    return {
      gone,
      roll: Math.sin(time / 700 + i * 2.1) * 0.014,
      swell: 1 + Math.sin(time / 900 + i * 1.3) * 0.02,
      out: 1 + gone * (0.1 + 0.4 * hash(i)),
      up: gone * (0.05 + 0.3 * hash(i + 4)),
      // The last of them go together: one alone would hang there like a plate.
      show:
        alpha *
        (1 - smoothstep(0.2, 0.95, gone)) *
        (1 - smoothstep(0.45, 0.85, apart)),
    };
  };
  const now = shape.billows.map((_, i) => partNow(i));
  const lampAt = (at: { x: number; y: number }) =>
    charge *
    Math.sqrt(
      Math.max(0, 1 - Math.hypot(at.x - root, (at.y - HEART) * 1.35) / SHINES),
    );
  const lit = (light: number, lamp: number) =>
    mixColour(
      mixColour(toneAt(shape.tones, light), HAZE, Math.min(1, lamp * 1.2)),
      LIGHT,
      lamp ** 1.5,
    );
  const round = (cx: number, cy: number, w: number, h: number) =>
    g.fillEllipse(cx, cy, w * 2, h * 2, w > 20 ? 26 : w > 7 ? 16 : 10);

  /** All of billow `i` in one colour: its bumps are one mass, not balls. */
  const billow = (
    i: number,
    color: number,
    show: number,
    { size = 1, grow = 0 } = {},
  ) => {
    const b = shape.billows[i]!,
      n = now[i]!;
    if (n.show <= 0.01) return;
    const w = b.r * wide * spread * n.swell * (1 - 0.3 * n.gone),
      // It draws out into a flat wisp: small round ones would be beads.
      h = w * (b.flat ?? 0.9) * (1 - 0.6 * n.gone),
      // Smaller, it lies against its upper left rim: open to the light.
      cx = x + b.x * wide * n.out * spread - (1 - size) * 0.78 * w,
      cy =
        y +
        (b.y * (b.y < 0 ? heap : 1) + n.roll - n.up) * wide -
        (1 - size) * h;
    g.fillStyle(color, show);
    bumps(shape)[i]!.forEach((bump, j) => {
      const s = bump.r * size * (j ? 1 - 0.6 * n.gone : 1);
      round(
        cx + bump.x * size * w,
        cy + bump.y * size * h,
        s * w + grow,
        s * h + grow,
      );
    });
  };
  /** The belly in one colour, `grow` px round it. It thins before the rest. */
  const left = 1 - smoothstep(0, 0.5, apart);
  const belly = (tone: number, show: number, size: number, grow = 0) => {
    if (left <= 0.01) return;
    shape.belly.forEach((s, i) => {
      const w = s.r * wide * spread * size,
        roll = Math.sin(time / 800 + i * 1.7) * 0.012;
      g.fillStyle(lit(tone, charge * 0.16), show * alpha * left);
      round(
        x + s.x * wide * spread,
        y + (s.y * (0.4 + 0.6 * heap) + roll - (1 - size) * s.r * 0.5) * wide,
        w + grow,
        w * (s.flat ?? 0.5) * (0.6 + 0.4 * left) + grow,
      );
    });
  };

  if (rich) strands(g, x, y, look, shape, spread);
  // Its line goes before it does, or it would show through as it thins.
  now.forEach((n, i) =>
    billow(i, INK, n.show ** 2 / alpha, { grow: shape.line }),
  );
  // No line under the belly: it frays into the rain.
  wisps(g, x, y, look, shape, spread, lit(0.04, charge * 0.25));
  if (rich) belly(0.02, 0.3, 1, 3.4);
  belly(0.02, 0.9, 1, 1.2);
  belly(0.07, 1, 0.94);
  if (rich) belly(0.13, 1, 0.74);
  // Its lightning glows through the belly where the bolt leaves it.
  if (charge > 0.02 && left > 0.01)
    for (const [size, strong] of [
      [1, 0.22],
      [0.72, 0.28],
      [0.44, 0.36],
    ] as const) {
      g.fillStyle(lit(0.3, 0.7), strong * charge * alpha * left);
      round(
        x + root * wide * spread,
        y + 0.05 * wide,
        0.36 * wide * spread * size,
        0.1 * wide * size,
      );
    }
  const steps = rich ? STEPS : FEW;
  now.forEach((n, i) => {
    const b = shape.billows[i]!,
      foot = shadeAt(b.y + b.r * 0.6),
      lamp = lampAt(b) * (0.8 + 0.2 * hash(i * 7 + 2));
    for (const [size, to] of steps)
      // Lightning shines out of its thick middle and leaves its foot dark.
      billow(
        i,
        lit(foot + (b.light - foot) * to, lamp * (0.4 + 0.6 * to)),
        n.show,
        { size },
      );
  });
}

/** Steps along a wisp. */
const ALONG = 8;
/** Torn wisps off the belly: long and thin, and fainter to their ends. */
function wisps(
  g: G,
  x: number,
  y: number,
  { wide, apart, alpha, heap, time, rich = true }: CloudLook,
  shape: CloudShape,
  spread: number,
  color: number,
) {
  const show =
    alpha * (1 - smoothstep(0, 0.45, apart)) * smoothstep(0.2, 0.7, heap);
  if (show <= 0.01) return;
  shape.wisps.forEach((s, i) => {
    const sway = Math.sin(time / 850 + i * 1.9) * 0.02,
      line = (k: number) => ({
        x: x + (s.x + s.across * k) * spread * wide,
        // It drops, then trails off level with the wind.
        y:
          y +
          (s.y * (0.4 + 0.6 * heap) +
            s.down * (2.3 * k - 1.3 * k * k) +
            sway * k) *
            wide,
      });
    // One in another, each longer and fainter: it has no end one can see.
    for (const [long, strong] of rich
      ? ([
          [1, 0.28],
          [0.8, 0.4],
          [0.58, 0.6],
          [0.36, 0.9],
        ] as const)
      : ([
          [0.9, 0.45],
          [0.5, 0.9],
        ] as const)) {
      const side = (to: 1 | -1) =>
        Array.from({ length: ALONG + 1 }, (_, j) => {
          const k = (j / ALONG) * long,
            p = line(k);
          return {
            x: p.x,
            y:
              p.y +
              to *
                s.thick *
                wide *
                Math.min(1, 0.25 + j / 2.5) *
                (1 - j / ALONG) ** 0.9 *
                (1 - k * 0.5),
          };
        });
      g.fillStyle(color, show * strong).fillPoints(
        [...side(-1), ...side(1).reverse()],
        true,
      );
    }
  });
}

/** Far rain hanging out of the belly in thin strands, slanting as its drops do. */
function strands(
  g: G,
  x: number,
  y: number,
  { wide, charge, apart, alpha, heap, time }: CloudLook,
  shape: CloudShape,
  spread: number,
) {
  const show =
    alpha * (1 - smoothstep(0, 0.4, apart)) * smoothstep(0.3, 0.9, heap);
  if (show <= 0.01) return;
  const color = mixColour(toneAt(shape.tones, 0.8), HAZE, charge * 0.5);
  shape.strands.forEach((s, i) => {
    const long = s.long * wide * (0.85 + 0.15 * Math.sin(time / 500 + i * 2.7)),
      from = { x: x + s.x * wide * spread, y: y + s.y * wide },
      at = (down: number, side: number) => ({
        x: from.x + 0.12 * long * down + side,
        y: from.y + long * down,
      });
    // One in another: fainter towards its end.
    for (const [down, half] of [
      [1, 0.9],
      [0.7, 1.3],
      [0.4, 1.6],
    ] as const)
      g.fillStyle(color, show * 0.26).fillPoints(
        [at(-0.3, 0), at(0.1, -half), at(down, 0), at(0.1, half)],
        true,
      );
  });
}
