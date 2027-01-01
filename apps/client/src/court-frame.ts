/**
 * How a duel court's pictures lie round its floor (1600 x 900 world px), in
 * one place for what paints them (arena-courts.ts, courts/), shows them
 * (battle/arena-scene.ts) and models them (scripts/court-blender).
 */
import type { Rect } from "@arena/shared";

/** How much room a block's picture has around its footprint (for chips and the gem's glow). */
export const BLOCK_PAD = 14;
/** How much of the world above the court (y < 0) the match view shows on a court. */
export const STANDS = 96;
/**
 * How much more of the world above the stands a phone may show: the PvP
 * badge (and the note under it) covers the top of the arena, so the camera
 * scrolls up past the stands by the badge's height. The worst measured
 * (568×320 with "Ring closing" under the badge) reached 169 units above the
 * stands; the camera never goes past this (follow-camera's coveredLimit).
 */
export const COURT_BEYOND = 192;
/**
 * How far each court's plain painted surround reaches past its left and
 * right walls and below its apron (world px): further than a phone's follow
 * camera can look with the controls' apron and RAID_OVERSCROLL
 * (follow-camera.ts), even with the skill buttons a third of the screen.
 */
export const COURT_SURROUND = 800;
/** Non-playable foreground revealed only as the mobile camera reaches the edge. */
export const COURT_APRON = 96;
/** The surround's picture: world px per canvas px is 1 / SURROUND_DENSITY. */
export const SURROUND_DENSITY = 0.5;
/** The surround's world rect (its picture's top-left and size), for a court
 * painted by code. */
export const SURROUND_RECT = {
  x: -COURT_SURROUND,
  y: -(STANDS + COURT_BEYOND),
  w: 1600 + 2 * COURT_SURROUND,
  h: STANDS + COURT_BEYOND + 900 + COURT_APRON + COURT_SURROUND,
};
/**
 * How far above the court every ground modeled in Blender is painted, duel
 * courts, raid arenas and Spire zones alike: past the highest a camera sees,
 * with room to spare (owner, 31 Dec 2026: "mở rộng khúc phía trên bản đồ xíu
 * phòng hờ camera"). A raid's camera goes highest: 319 px, a hit's push
 * included. What is painted goes on for at least 150 more, and a quarter of
 * all that (tests/unit/court-reach.test.ts, court-raid-layout.test.ts).
 */
export const MODELED_TOP = 470;
/**
 * A modeled court's surround: as large as a painted one, so the same memory,
 * moved up. Below the apron it still reaches far past what a camera sees.
 */
export const MODELED_SURROUND_RECT = { ...SURROUND_RECT, y: -MODELED_TOP };
/** The world round a modeled raid arena: as large as the painted ones
 * (world-art/kit.ts, WORLD), so the same memory, moved up as well. */
export const MODELED_RAID_RECT = {
  x: -1000,
  y: -MODELED_TOP,
  w: 3600,
  h: 1800,
};
/** Where a court's own pictures lie, all in one column: beyond, stands, floor, apron. */
const COLUMN = {
  top: -(STANDS + COURT_BEYOND),
  bottom: 900 + COURT_APRON,
  width: 1600,
};
/**
 * The parts of a surround drawn (world px): left and right of the court the
 * whole height, below its apron, and above the world beyond the stands where
 * it reaches further up. Not under the court's own pictures, which cover it:
 * there it would fill a phone's whole screen once more every frame
 * (tests/unit/court-surround.test.ts).
 */
export function surroundStrips(r: Rect): Rect[] {
  const { top, bottom, width } = COLUMN;
  return [
    { x: r.x, y: r.y, w: -r.x, h: r.h },
    { x: width, y: r.y, w: r.x + r.w - width, h: r.h },
    { x: 0, y: bottom, w: width, h: r.y + r.h - bottom },
    { x: 0, y: r.y, w: width, h: top - r.y },
  ].filter((s) => s.h > 0);
}

/** A part of the surround's picture and where it shows: `from` in the
 * picture's px, `density` of them to a world px. */
export interface SurroundPiece {
  at: Rect;
  from: Rect;
  density: number;
}
/** The courts that have them, by id: the game and their models read it here. */
export const SHARP_SIDED: ReadonlySet<string> = new Set([
  "tide-pools",
  "ember-forge",
]);
/**
 * The strips right beside a modeled court's long edges, for a court with
 * something to see there (Lily Marsh's banks, Sweet Kitchen's oak boards). The
 * surround is half as sharp as the court, but its middle never shows
 * (surroundStrips): the strips lie there finer, cut in pieces, in the same
 * picture and the same memory (scripts/court-blender/sides.py).
 */
export const SHARP_SIDE = {
  /** How far out from the court each strip goes (world px). */
  wide: 84,
  /** Down to the apron's foot, up in `pieces` of `tall` each (world px). */
  tall: 424,
  pieces: 3,
  /** Picture px to a world px. */
  density: 1.5,
  /** Picture px of the real thing round each piece, for a smooth edge. */
  bleed: 3,
};
export function sharpSides(): SurroundPiece[] {
  const { wide, tall, pieces, density, bleed } = SHARP_SIDE,
    { top, bottom, width } = COLUMN;
  const cell = wide * density + 2 * bleed;
  const hole = {
    x: -MODELED_SURROUND_RECT.x * SURROUND_DENSITY,
    y: (top - MODELED_SURROUND_RECT.y) * SURROUND_DENSITY,
  };
  return [-wide, width].flatMap((x, side) =>
    Array.from({ length: pieces }, (_, i) => ({
      at: { x, y: bottom - (pieces - i) * tall, w: wide, h: tall },
      from: {
        x: hole.x + bleed + (side * pieces + i) * cell,
        y: hole.y + bleed,
        w: wide * density,
        h: tall * density,
      },
      density,
    })),
  );
}
/** Every piece a court's surround is drawn in, the crisp ones last (on top). */
export function surroundPieces(r: Rect, sharp = false): SurroundPiece[] {
  const d = SURROUND_DENSITY;
  const soft = surroundStrips(r).map((at) => ({
    at,
    from: {
      x: (at.x - r.x) * d,
      y: (at.y - r.y) * d,
      w: at.w * d,
      h: at.h * d,
    },
    density: d,
  }));
  return sharp ? [...soft, ...sharpSides()] : soft;
}
