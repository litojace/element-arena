import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { hash, type G } from "../fx-kits";
import { BILLOWS, STRANDS } from "./thundercloud-shape";

/**
 * Thunderstorm's cloud: billows that carry smaller ones on their lit side,
 * lit from the upper left, over a belly of hanging pouches of every size, and
 * its own lightning showing through from inside, by the bolt it sends down.
 */

/** From its deepest shade to full light. */
const TONES = [0x1f1d42, 0x33315f, 0x4b4a82, 0x6a6ba6, 0x9296c9, 0xc0c7ea];
/** The dark round it, and how many px of it. */
const INK = 0x14122b,
  EDGE = 2.2;
/** How far a billow's own light and shade part, in shares of the tones. */
const DEPTH = 0.17;
/** A billow's height for its width. */
const TALL = 0.9;
/** Lightning seen through cloud: violet where it is thick, then nearly white. */
const HAZE = 0xa98bf2,
  LIGHT = 0xfff0b8;
/** Where along it a bolt leaves, left or right, 1 its half width. */
export const ROOT = 0.36;
/** From where in the cloud its lightning shines, and how far. */
const HEART = -0.02,
  SHINES = 0.6;

export interface CloudLook {
  /** Half its width. */
  wide: number;
  /** 0 a wisp, 1 heaped full. */
  heap: number;
  /** 0..1: how much lightning shows inside it. */
  charge: number;
  /** How far it has thinned out, billow by billow. */
  apart: number;
  alpha: number;
  time: number;
  /** Every small billow and strand of rain, or only the large ones (Low). */
  rich?: boolean;
  /** Where along it its lightning is, 1 its half width. */
  root?: number;
}

const toneAt = (light: number) => {
  const at = Math.min(0.9999, Math.max(0, light)) * (TONES.length - 1),
    i = Math.floor(at);
  return mixColour(TONES[i]!, TONES[i + 1]!, at - i);
};

/** One round of a billow, from the billow's middle, 1 its radius. */
interface Bump {
  x: number;
  y: number;
  r: number;
}
/** What each billow is rounded out of: itself and its small ones. */
const BUMPS: readonly Bump[][] = BILLOWS.map(({ knobs = 0, faces = 0 }, of) => [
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

/** The cloud with the middle of its belly at (x, y). */
export function thundercloud(g: G, x: number, y: number, look: CloudLook) {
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
  const now = BILLOWS.map((_, i) => {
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
      // It shrinks as the whole small puff it is, and fades once it is small.
      size: 1 - 0.62 * gone,
      // The last of them go together: none is left hanging there alone.
      show:
        alpha *
        (1 - smoothstep(0.3, 1, gone)) *
        (1 - smoothstep(0.42, 0.82, apart)),
    };
  });
  /** All of billow `i` in one colour: its bumps are one mass, not balls. */
  const mass = (
    i: number,
    color: number,
    show: number,
    { size = 1, grow = 0 } = {},
  ) => {
    const b = BILLOWS[i]!,
      n = now[i]!;
    if (n.show <= 0.01) return;
    const w = b.r * wide * spread * n.swell * n.size,
      h = w * TALL,
      // Smaller, it draws to its upper left, where the light comes from.
      cx = x + b.x * wide * n.out * spread - (1 - size) * 0.5 * w,
      cy =
        y +
        (b.y * (b.y < 0 ? heap : 1) + n.roll - n.up) * wide -
        (1 - size) * 0.72 * h;
    g.fillStyle(color, show);
    BUMPS[i]!.forEach((bump, j) => {
      if (j && !rich) return;
      // Without its small ones it is a little rounder, or gaps would show.
      const s = bump.r * size * (j || rich ? 1 : 1.07);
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
      mixColour(toneAt(light), HAZE, Math.min(1, lamp * 1.3)),
      LIGHT,
      lamp ** 1.5,
    );
  if (rich) strands(g, x, y, look, spread);
  // Its edge goes before it does, or it would show through as it thins.
  now.forEach((n, i) => mass(i, INK, n.show ** 2 / alpha, { grow: EDGE }));
  now.forEach((n, i) => {
    const { x: bx, y: by, light } = BILLOWS[i]!,
      far = Math.hypot(bx - root, (by - HEART) * 1.35),
      // Thick and thin: neighbours never light up alike.
      lamp =
        charge *
        Math.sqrt(Math.max(0, 1 - far / SHINES)) *
        (0.8 + 0.2 * hash(i * 7 + 2));
    // Its shaded side, its body, its light from the upper left. Lightning
    // shines out of its thick middle and leaves its rim dark.
    mass(i, lit(light - DEPTH, lamp * 0.3), n.show);
    mass(i, lit(light - DEPTH * 0.35, lamp * 0.65), n.show, { size: 0.9 });
    mass(i, lit(light + DEPTH * 0.3, lamp * 0.9), n.show, { size: 0.74 });
    if (rich) mass(i, lit(light + DEPTH, lamp), n.show, { size: 0.5 });
  });
}

/** Far rain hanging out of the belly in thin strands, slanting as its drops do. */
function strands(
  g: G,
  x: number,
  y: number,
  { wide, charge, apart, alpha, heap, time }: CloudLook,
  spread: number,
) {
  const show =
    alpha * (1 - smoothstep(0, 0.4, apart)) * smoothstep(0.3, 0.9, heap);
  if (show <= 0.01) return;
  const color = mixColour(toneAt(0.62), HAZE, charge * 0.5);
  STRANDS.forEach((s, i) => {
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
