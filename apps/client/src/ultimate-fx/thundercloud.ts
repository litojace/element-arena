import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { fogPicture } from "../storm-fog/sheet";

/**
 * Thunderstorm's cloud, of fog (docs/scenery-style.md, "Clouds"): a heap and, before it, a dark sagging belly, two
 * painted pictures that sway each by itself and melt into one another. They
 * come and go together, or one would show through the other. The lightning
 * inside is a second picture of each, seen through its fog.
 */
const PARTS = ["heap", "belly"] as const;
/** Where in it a bolt leaves it, to either side of its middle. */
export const ROOT = 0.36;
/** One picture over the one before it at the same depth. */
const LATER = 1e-12;

export interface CloudLook {
  /** Half its width. */
  wide: number;
  /** 0 a wisp, 1 heaped full. */
  heap: number;
  /** 0..1: how much lightning shows inside it. */
  charge: number;
  /** Where that is: -ROOT by its left bolt, ROOT by its right one. */
  root?: number;
  /** How far it has thinned out, 0..1. */
  apart: number;
  alpha: number;
  time: number;
}

/** The cloud with the middle of its foot at (x, y), at a layer's `depth`. */
export function thundercloud(
  fx: Fx,
  x: number,
  y: number,
  depth: number,
  { wide, heap, charge, apart, alpha, time, root = 0 }: CloudLook,
) {
  if (alpha <= 0.01 || heap <= 0) return;
  const gone = smoothstep(0, 1, apart),
    show = alpha * smoothstep(0, 0.45, heap) * (1 - gone),
    // It swells as it gathers, and spreads and lifts as it thins.
    size = 0.6 + 0.4 * heap,
    across = size * (1 + 0.22 * gone),
    tall = size * (1 - 0.12 * gone);
  const now = PARTS.map((_, i) => ({
    x: x + Math.sin(time / 1100 + i * 2.3) * 0.014 * wide,
    y: y + (Math.sin(time / 800 + i * 1.7) * 0.012 - 0.06 * gone) * wide,
    wide: wide * across * (1 + Math.sin(time / 950 + i * 1.9) * 0.012),
    tall: wide * tall * (1 + Math.sin(time / 760 + i * 2.1) * 0.018),
  }));
  const put = (i: number, suffix: string, strong: number) => {
    const at = now[i]!,
      { across, down, ...picture } = fogPicture(PARTS[i]! + suffix);
    fx.picture({
      ...picture,
      x: at.x,
      y: at.y,
      scaleX: at.wide * across,
      scaleY: at.tall * down,
      alpha: show * strong,
      depth: depth + LATER * fx.picturesPlaced,
    });
  };
  PARTS.forEach((_, i) => put(i, "", 1));
  // Over both, or the belly's thin top would lie across the heap's light. It moves over from one side to the other with its root.
  const right = Math.min(1, Math.max(0, 0.5 + root / ROOT / 2));
  for (const [suffix, share] of [
    ["-left", 1 - right],
    ["-right", right],
  ] as const)
    PARTS.forEach((_, i) => put(i, suffix, charge * Math.sqrt(share)));
}
