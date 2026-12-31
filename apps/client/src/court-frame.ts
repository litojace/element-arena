/**
 * How a duel court's pictures lie round its floor (1600 x 900 world px), in
 * one place for what paints them (arena-courts.ts, courts/), shows them
 * (battle/arena-scene.ts) and models them (scripts/court-blender).
 */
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
/** The surround's world rect (its picture's top-left and size). */
export const SURROUND_RECT = {
  x: -COURT_SURROUND,
  y: -(STANDS + COURT_BEYOND),
  w: 1600 + 2 * COURT_SURROUND,
  h: STANDS + COURT_BEYOND + 900 + COURT_APRON + COURT_SURROUND,
};
