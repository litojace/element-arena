/**
 * How the Spire's court pictures lie round its floor (1600 x 900 world px),
 * in one place for what paints them (spire-court-art.ts) and what models them
 * (scripts/court-blender/spire-layout.ts), as court-frame.ts is for the duel
 * courts.
 */
import { MODELED_TOP } from "./court-frame";

/** How wide the platform's coping band is along each edge (walkable). */
export const SPIRE_RIM = 26;
/** The world rectangle the sky covers (the court sits in the middle). */
export const SPIRE_SKY = { x: -520, y: -340, w: 2640, h: 1580 };
/** Sky pixels per world px: soft, so small (it never follows the device scale). */
export const SPIRE_SKY_K = 0.42;
/**
 * The world round a zone modeled in Blender: past anything the raid camera
 * shows (990 px each side on a very wide, low window), as high up as every
 * modeled ground (tests/unit/court-spire-layout.test.ts).
 */
export const MODELED_SPIRE_RECT = {
  x: -1000,
  y: -MODELED_TOP,
  w: 3600,
  h: 1710,
};
