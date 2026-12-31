import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { fogPicture } from "../storm-fog/sheet";

/**
 * Thunderstorm's cloud, of soft fog (docs/ultimate-moment.md): one painted
 * picture that gathers, sways and thins, and over it the lightning inside,
 * seen through its fog, by the bolt on its left or the one on its right.
 */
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
    // It heaps up as it gathers, and spreads and lifts as it thins.
    across =
      wide *
      (0.6 + 0.4 * heap) *
      (1 + 0.22 * gone) *
      (1 + Math.sin(time / 950) * 0.014),
    high =
      wide *
      (0.3 + 0.7 * heap) *
      (1 - 0.12 * gone) *
      (1 + Math.sin(time / 760) * 0.022),
    lean = Math.sin(time / 1100) * 0.012;
  const put = (name: string, strong: number) => {
    const { wideAt1, highAt1, ...picture } = fogPicture(name);
    fx.picture({
      ...picture,
      x,
      y: y - 0.06 * gone * wide,
      scaleX: across * wideAt1,
      scaleY: high * highAt1,
      rotation: lean,
      alpha: show * strong,
      depth: depth + LATER * fx.picturesPlaced,
    });
  };
  put("cloud", 1);
  // Its light moves over from one side to the other with its root. A little
  // charge hardly shows, so its belly is dark until lightning is near.
  const right = Math.min(1, Math.max(0, 0.5 + root / ROOT / 2)),
    lit = charge ** 1.2;
  put("left", lit * Math.sqrt(1 - right));
  put("right", lit * Math.sqrt(right));
}
