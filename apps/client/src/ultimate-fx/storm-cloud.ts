import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { fogPicture, type CloudName } from "./storm-fog/sheet";
import type { CloudLook } from "./thundercloud";

/**
 * A storm cloud of fog: a few great parts, each a painted picture, that
 * gather, sway and thin each by itself and melt into one another. The
 * lightning inside it is a second picture of each part, seen through its fog.
 */
interface Part {
  name: string;
  /** Which way it comes in and thins out, 1 the cloud's half width. */
  out: { x: number; y: number };
  /** Its turn: how soon it gathers and goes, 0 to 1. */
  turn: number;
}
/** Back to front. */
const PARTS: readonly Part[] = [
  { name: "tower", out: { x: -0.06, y: -0.12 }, turn: 0.5 },
  { name: "right", out: { x: 0.34, y: -0.03 }, turn: 0.75 },
  { name: "left", out: { x: -0.34, y: -0.02 }, turn: 1 },
  { name: "belly", out: { x: 0.05, y: 0.05 }, turn: 0 },
];
/** Where in it a bolt leaves it, to either side of its middle. */
export const ROOT = 0.36;
/** One picture over the one before it at the same depth. */
const LATER = 1e-12;

export interface Fog extends CloudLook {
  /** Where its lightning is: -ROOT its left bolt, ROOT its right one. */
  root?: number;
}

/** The cloud with the middle of its foot at (x, y), at a layer's depth. */
export function stormCloud(
  fx: Fx,
  cloud: CloudName,
  x: number,
  y: number,
  depth: number,
  { wide, heap, charge, apart, alpha, time, root = 0 }: Fog,
) {
  if (alpha <= 0.01 || heap <= 0) return;
  const now = PARTS.map(({ out, turn }, i) => {
    const come = smoothstep(turn * 0.25, 0.3 + turn * 0.25, heap),
      gone = smoothstep(turn * 0.25, 0.75 + turn * 0.25, apart),
      off = 0.5 * (1 - come) + 0.75 * gone,
      size = (0.62 + 0.38 * heap) * (1 + 0.16 * gone);
    return {
      x: x + (out.x * off + Math.sin(time / 1100 + i * 2.3) * 0.012) * wide,
      y: y + (out.y * off + Math.sin(time / 800 + i * 1.7) * 0.012) * wide,
      wide: wide * size * (1 + Math.sin(time / 950 + i * 1.3) * 0.012),
      tall: wide * size * (1 + Math.sin(time / 760 + i * 2.1) * 0.016),
      show: alpha * come * (1 - gone),
    };
  });
  const put = (i: number, suffix: string, strong: number) => {
    const at = now[i]!,
      { across, down, ...picture } = fogPicture(cloud, PARTS[i]!.name + suffix);
    fx.picture({
      ...picture,
      x: at.x,
      y: at.y,
      scaleX: at.wide * across,
      scaleY: at.tall * down,
      alpha: at.show * strong,
      depth: depth + LATER * fx.picturesPlaced,
    });
  };
  PARTS.forEach((_, i) => put(i, "", 1));
  // Over all of them, or a part in front would lie across the light in one
  // behind it. It moves over from one side to the other with its root.
  const right = Math.min(1, Math.max(0, 0.5 + root / ROOT / 2));
  for (const [suffix, share] of [
    ["-left", 1 - right],
    ["-right", right],
  ] as const)
    PARTS.forEach((_, i) => put(i, suffix, charge * Math.sqrt(share)));
}
