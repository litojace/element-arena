/** What a crew member's picture shows, in the champion drawing's own units:
 *  for who draws it (figure.ts) and who places it on the page (deck.ts). */
import type { Box } from "../animation/rig-bounds";

/** Where a champion's feet meet the ground in its drawing. */
export const FEET: readonly [x: number, y: number] = [100, 176];
/** Room for the tallest hat, a raised arm and the widest prop. */
export const FIGURE_BOX: Box = [-40, -70, 280, 266];
