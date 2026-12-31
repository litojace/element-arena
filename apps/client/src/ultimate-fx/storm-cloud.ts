import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { hash, type G } from "../fx-kits";
import type { CloudLook } from "./thundercloud";

/**
 * A storm cloud, heaped out of billows that carry smaller ones on their lit
 * side, with a belly of hanging pouches and torn shreds under it. What it is
 * made of is a `CloudShape`; this only draws one.
 */

/** One billow, 1 the cloud's half width: where, how wide and how high. */
export interface Billow {
  x: number;
  y: number;
  r: number;
  /** Its height for its width. */
  flat?: number;
  /** 0 in the cloud's deepest shade, 1 in full light. */
  light: number;
  /** Small ones on its rim, and which way they face (radians, -PI/2 up). */
  knobs?: number;
  faces?: number;
  /** It ends in a torn tail this long, curling to its right (below 0, left). */
  tail?: number;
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
  /** The dark round it: how many px out, and how strong, widest first. */
  edges: readonly { grow: number; color: number; alpha: number }[];
  /** How far a billow's own light and shade part, in shares of the tones. */
  depth: number;
  billows: readonly Billow[];
  strands: readonly Strand[];
}

/** Lightning seen through cloud: violet where it is thick, then nearly white. */
const HAZE = 0xa98bf2,
  LIGHT = 0xfff0b8;
/** From where in the cloud its lightning shines, and how far. */
const HEART = -0.02,
  SHINES = 0.6;

const toneAt = (tones: readonly number[], light: number) => {
  const at = Math.min(0.9999, Math.max(0, light)) * (tones.length - 1),
    i = Math.floor(at);
  return mixColour(tones[i]!, tones[i + 1]!, at - i);
};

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
        a = faces + share * 2.9 + (hash(seed) - 0.5) * 0.4,
        r = 0.3 + 0.24 * hash(seed + 0.4),
        out = 1.1 - r * 0.62;
      return { x: Math.cos(a) * out, y: Math.sin(a) * out, r };
    }),
  ]);
  bumpsOf.set(shape, all);
  return all;
}

/** Steps along a tail. */
const TAIL = 7;
/** A billow's torn tail, 1 its radius: down and round, to a point. */
function tailOf(long: number, grow: number): { x: number; y: number }[] {
  const side = Math.sign(long),
    l = Math.abs(long),
    spine = (k: number) => ({
      x: side * (0.1 + 0.55 * k + 0.75 * k * k) * l,
      y: 0.3 + (1.5 * k - 0.62 * k * k) * l,
    }),
    along = (to: 1 | -1) =>
      Array.from({ length: TAIL + 1 }, (_, i) => {
        const k = i / TAIL,
          p = spine(k),
          q = spine(k + 0.01),
          far = Math.hypot(q.x - p.x, q.y - p.y),
          // Its dark edge runs to a point too, a little past it.
          half = i < TAIL ? (0.55 * (1 - k) ** 0.85 + grow) * to : 0,
          past = i < TAIL ? 0 : (3 * grow) / far;
        return {
          x: p.x - ((q.y - p.y) / far) * half + (q.x - p.x) * past,
          y: p.y + ((q.x - p.x) / far) * half + (q.y - p.y) * past,
        };
      });
  return [...along(1), ...along(-1).reverse()];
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
  /** Where a billow is now, and how much of it is left. */
  const now = shape.billows.map((b, i) => {
    // Each in its own time, and drifting its own way: up, and outward.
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
  });
  /** All of billow `i` in one colour: its bumps are one mass, not balls. */
  const mass = (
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
      // Smaller, it draws to its upper left, where the light comes from.
      cx = x + b.x * wide * n.out * spread - (1 - size) * 0.5 * w,
      cy =
        y +
        (b.y * (b.y < 0 ? heap : 1) + n.roll - n.up) * wide -
        (1 - size) * 0.72 * h;
    g.fillStyle(color, show);
    if (b.tail && rich)
      g.fillPoints(
        tailOf(b.tail * (1 - 0.5 * n.gone), grow / w).map((p) => ({
          x: cx + p.x * size * w,
          y: cy + p.y * size * h,
        })),
        true,
      );
    bumps(shape)[i]!.forEach((bump, j) => {
      if (j && !rich) return;
      // Its small ones sink into it as it goes.
      // Without its small ones it is a little rounder, or gaps would show.
      const s = bump.r * size * (j ? 1 - 0.6 * n.gone : rich ? 1 : 1.07);
      g.fillEllipse(
        cx + bump.x * size * w,
        cy + bump.y * size * h,
        (s * w + grow) * 2,
        (s * h + grow) * 2,
        s * w > 16 ? 24 : s * w > 6 ? 14 : 10,
      );
    });
  };
  const lit = (light: number, lamp: number) =>
    mixColour(
      mixColour(toneAt(shape.tones, light), HAZE, Math.min(1, lamp * 1.3)),
      LIGHT,
      lamp ** 1.5,
    );
  if (rich) strands(g, x, y, look, shape, spread);
  // Its edge goes before it does, or it would show through as it thins.
  for (const e of shape.edges)
    now.forEach((n, i) =>
      mass(i, e.color, (e.alpha * n.show ** 2) / alpha, { grow: e.grow }),
    );
  now.forEach((n, i) => {
    const { x: bx, y: by, light } = shape.billows[i]!,
      d = shape.depth,
      far = Math.hypot(bx - root, (by - HEART) * 1.35),
      // Thick and thin: neighbours never light up alike.
      lamp =
        charge *
        Math.sqrt(Math.max(0, 1 - far / SHINES)) *
        (0.8 + 0.2 * hash(i * 7 + 2));
    // Its shaded side, its body, its light from the upper left. Lightning
    // shines out of its thick middle and leaves its rim dark.
    mass(i, lit(light - d, lamp * 0.3), n.show);
    mass(i, lit(light - d * 0.35, lamp * 0.65), n.show, { size: 0.9 });
    mass(i, lit(light + d * 0.3, lamp * 0.9), n.show, { size: 0.74 });
    if (rich) mass(i, lit(light + d, lamp), n.show, { size: 0.5 });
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
  const color = mixColour(toneAt(shape.tones, 0.62), HAZE, charge * 0.5);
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
      [0.7, 1.4],
      [0.4, 1.8],
    ] as const)
      g.fillStyle(color, show * 0.3).fillPoints(
        [at(-0.3, 0), at(0.1, -half), at(down, 0), at(0.1, half)],
        true,
      );
  });
}
