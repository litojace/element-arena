/**
 * The canyon's rock on the trail: red walls rising beside the road, each
 * with a ragged, stepped top, a lit west face and a shaded east one (the
 * low western sun), and the scree they have dropped.
 */
import { fbm, type Ctx } from "../../../../comic/scenery/paint/brush";
import { pebble } from "../../../../comic/scenery/paint/vale-props";
import type { Stand } from "../stand";
import { redRock } from "./materials";

/**
 * A red cliff standing on (x, y), 190 by 190 at k 1: a broad foot of
 * talus, a face stepping back in ledges as it rises, a flat cap, so it
 * reads as a wall of bedded rock, not a spire.
 */
export function cliff(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const w = 190 * k,
    h = 190 * k;
  const pts: [number, number][] = [[x - w / 2, foot]];
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    // Talus at the feet, then the face in ledges, then the cap.
    const rise = Math.min(1, (0.5 - Math.abs(u - 0.5)) * 3.2);
    const ledges = Math.round(fbm(u * 5, seed, seed, 2) * 5) / 5;
    const top = h * rise * (0.7 + ledges * 0.3);
    pts.push([x - w / 2 + u * w, foot - top]);
  }
  pts.push([x + w / 2, foot]);
  redRock(c, pts, { seed, haze, split: x + w * 0.1 });
}

/** A scatter of fallen stones. */
export function scree(c: Ctx, s: Stand) {
  for (let i = 0; i < 5; i++)
    pebble(
      c,
      s.x + (i - 2) * 6 * s.k,
      s.y - ((i * 7) % 5) * s.k,
      (2.2 + ((i * 3) % 4)) * s.k,
      s.seed + i,
    );
}
