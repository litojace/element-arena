/**
 * Lily Marsh: a golden meadow in the middle of a still lake, with a reed
 * cutter's hut and an old stone frog on the bank behind. Modeled in Blender
 * (scripts/court-blender/tide_pools; the court's id is tide-pools); this
 * places its pictures and moves the water of its ponds.
 */
import { afloatOn } from "./lily-marsh-afloat";
import { modeledCourt } from "./modeled-court";
import cover from "./painted/tide-pools-cover.json";
import { pondSwell } from "./pond-swell";
import type { CourtArt } from "./types";

export const LILY_MARSH: CourtArt = {
  ...modeledCourt("tide-pools", cover, {
    ground: "#9a9a48",
    wall: "#5f6a38",
    cover: "#7a5a3a",
    coverEdge: "#38251a",
  }),
  water(layout) {
    const pools = layout.hazards.filter((h) => h.kind === "pool");
    return pondSwell(pools, (i) => afloatOn(pools[i]!, i));
  },
};
