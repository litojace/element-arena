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
 * How much further up than the camera's limit a modeled court is painted
 * (owner, 31 Dec 2026: "mở rộng khúc phía trên bản đồ xíu phòng hờ camera").
 * The view ends at most STANDS + COURT_BEYOND above the court; a hit's push
 * adds 14 (CAMERA_PUSH.strong of the view's width). What is painted goes on
 * for at least 150 more, and a quarter of all that
 * (tests/unit/court-reach.test.ts).
 */
export const COURT_SPARE = 168;
/**
 * A modeled court's surround: the same size, so the same memory, moved up by
 * the spare. Below the apron it still reaches far past what a camera sees.
 */
export const MODELED_SURROUND_RECT = {
  ...SURROUND_RECT,
  y: SURROUND_RECT.y - COURT_SPARE,
};
/**
 * The world round a modeled raid arena: as large as the painted ones
 * (world-art/kit.ts, WORLD), so the same memory, and 20 px further up for the
 * same spare room above what the raid camera shows
 * (tests/unit/court-raid-layout.test.ts).
 */
export const MODELED_RAID_RECT = { x: -1000, y: -470, w: 3600, h: 1800 };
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
