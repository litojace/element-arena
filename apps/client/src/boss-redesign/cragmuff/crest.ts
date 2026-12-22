// Ascendant Cragmuff's crest: magma crystals standing behind the topknot,
// which hides their roots.
import type { Ctx } from "../kit/brush";
import { vec, type View } from "../kit/view";
import type { HeadShape } from "./head";
import type { Materials } from "./palette";
import { paintShards, type Shard } from "./shards";

/** From the crown: across, how far back, the lean outwards, its size. */
const POINTS: [
  x: number,
  z: number,
  lean: number,
  length: number,
  width: number,
][] = [
  [0, -8, 0.04, 78, 22],
  [-14, -5, -0.32, 66, 18],
  [15, -5, 0.38, 62, 18],
  [-24, 0, -0.75, 50, 14],
  [25, 0, 0.8, 48, 14],
];

export function paintCrest(ctx: Ctx, view: View, h: HeadShape, m: Materials) {
  const shards = POINTS.map(([x, z, lean, length, width]): Shard => ({
    root: vec(x, h.y * 0.9, z),
    // The outer ones lean further back, so they fan out from the side too.
    grows: vec(lean, 1, 0.1 - Math.abs(lean)),
    length,
    width,
  }));
  paintShards(ctx, view, shards, m);
}
