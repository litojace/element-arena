/**
 * Where things lie in the root court's painted pictures
 * (paint/roots-court.ts), shared by the painter and the battle that shows
 * them (story/court/): the court, the world round it, and the sheet of its
 * standing stones.
 */
import { RULES, type Rect } from "@arena/shared";
import { spireCourtLayout } from "../../../../../../packages/shared/src/spire-court";
import { WORLD, type RGB } from "../../../world-art/kit";
import { BLOCK_H } from "../../../arena-courts";

/** The court and the world round it, world px. */
export const ROOTS_COURT = {
  court: { x: 0, y: 0, w: RULES.width, h: RULES.height },
  world: { x: WORLD.x, y: WORLD.y, w: WORLD.width, h: WORLD.height },
} as const;

/** Canvas pixels per world px of the painted world round the court. */
export const ROOTS_WORLD_DENSITY = 0.6;

/** The dark the world ends in: the camera's background past the picture. */
export const ROOTS_COURT_EDGE: RGB = [24, 18, 24];

/** How high a standing stone's near face is: as on every court. */
export const STONE_FACE = BLOCK_H;
/** Room round a stone for the root that holds it, and round it for its shadow. */
const ROOM = { stone: 26, shadow: 74 };
const grown = (r: Rect, by: number): Rect => ({
  x: r.x - by,
  y: r.y - by,
  w: r.w + by * 2,
  h: r.h + by * 2,
});

/** One standing stone: what stops fighters, and its two pictures. */
export interface CourtStone {
  foot: Rect;
  /** Where each picture goes on the court (world px). */
  stone: Rect;
  shadow: Rect;
  /** Where each is on the sheet (the sheet's own units: world px). */
  on: { stone: Rect; shadow: Rect };
}

/** What First Tussle's cover stands on: the Spire's first floor (spire-court.ts). */
const FEET = spireCourtLayout(1, "wave")?.blocks ?? [];
/** Between two pictures on the sheet, so neither bleeds into the other. */
const GAP = 2;
const shadowRow = Math.max(...FEET.map((f) => grown(f, ROOM.stone).h)) + GAP;

/** The standing stones, a column of the sheet each: stone over shadow. */
export const COURT_STONES: readonly CourtStone[] = FEET.map((foot, i) => {
  const stone = grown(foot, ROOM.stone),
    shadow = grown(foot, ROOM.shadow);
  const x = FEET.slice(0, i).reduce(
    (sum, f) => sum + grown(f, ROOM.shadow).w + GAP,
    0,
  );
  return {
    foot,
    stone,
    shadow,
    on: {
      stone: { ...stone, x, y: 0 },
      shadow: { ...shadow, x, y: shadowRow },
    },
  };
});
/** The sheet's size, world px. */
export const STONE_SHEET = {
  w: Math.max(...COURT_STONES.map(({ on }) => on.shadow.x + on.shadow.w)),
  h: Math.max(...COURT_STONES.map(({ on }) => on.shadow.y + on.shadow.h)),
};
