import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import {
  FAR,
  NEAR,
  onStem,
} from "../../../../champion-redesign/lumoth-antennae";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { headPast } from "../../round-head";
import type { Kit, TailoredLayers } from "../../types";
import { chorong } from "../props/chorong";
import { GOLD, INK, RED } from "./cloth";

/**
 * A red and blue lantern on each antenna, and round the head the thin ribbon
 * of a girl's braid (baessi-daenggi), a flower of silver leaf over the brow.
 */
const RIBBON: Record<RedesignView, readonly Pt[]> = {
  down: [
    [46, 85],
    [70, 70.4],
    [100, 65.6],
    [130, 70.4],
    [154, 85],
  ],
  left: [
    [50, 72],
    [80, 66.4],
    [112, 70.4],
    [152, 94],
  ],
  up: [
    [46, 72],
    [74, 85],
    [100, 88],
    [126, 85],
    [154, 72],
  ],
};
const FLOWER: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 65], 1],
  left: [[66.6, 67.6], 0.5],
};
const flower = ([x, y]: Readonly<Pt>, wide: number) =>
  [
    [INK, 4.6],
    ["#dfe9f4", 3.3],
  ]
    .map(([color, r]) =>
      Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return dot(
          +(x + Math.sin(a) * 4.6 * wide).toFixed(1),
          +(y - Math.cos(a) * 4.6).toFixed(1),
          +r * wide,
          +r,
          `${color}`,
        );
      }).join(""),
    )
    .join("") +
  dot(x, y, 3.4 * wide, 3.4, INK) +
  dot(x, y, 2.4 * wide, 2.4, "#ff6f7f") +
  dot(x - 0.8 * wide, y - 0.9, 0.9, 0.8, "#ffffff");
const ribbon = (dir: RedesignView) => (k: Kit) => {
  const d = smooth(RIBBON[dir], false);
  return k.cut(
    line(d, INK, 7) +
      line(d, RED.base, 4) +
      line(d, RED.light, 1, 0.7) +
      `<path d="${d}" fill="none" stroke="${GOLD.base}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="butt"/>`,
    headPast(dir, 1.6),
  );
};
const CORD = 6,
  SIZE = 0.96;
const mirroredAt = ([x, y]: Pt): Pt => [200 - x, y];
export const headwear = (dir: RedesignView): TailoredLayers => {
  const hung = (name: string, from: Pt) => (k: Kit) =>
    chorong(k, name, { from, cord: CORD, size: SIZE, ink: INK });
  const tip = onStem(1),
    at = FLOWER[dir];
  return {
    earFar:
      dir === "left"
        ? {
            under: hung("far", onStem(1, FAR)),
            over: hung("near", onStem(1, NEAR)),
          }
        : {
            over: (k) => hung("a", tip)(k) + hung("b", mirroredAt(tip))(k),
          },
    head: { over: ribbon(dir) },
    // Over the crest, which hangs on the brow.
    ...(at && { flame: { over: () => flower(...at) } }),
  };
};
