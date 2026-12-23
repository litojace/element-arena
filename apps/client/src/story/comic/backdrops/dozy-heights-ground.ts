/**
 * Where a figure's feet go in Dozy Heights (chapter 4), read off the
 * pictures before anyone is placed (CLAUDE.md, "Comics: feet on one line,
 * nobody inside a thing"). Each number is a `spot.bottom`: everyone in a row
 * takes the same one, "you" too. A second row is another line, further up,
 * and its figures smaller: by how far each line is under the eye line.
 *
 * The eye line is 44 up in all of them (vale-frame.ts HORIZON); a panel is
 * 2.45 (a desktop) to 3.1 (844×390) times as wide as tall, so a spot's x
 * meets the picture up to a tenth of the way in or out. The room given for x
 * holds at both.
 */
import { FRAME } from "../scenery/vale-frame";
import type { SceneBox } from "./backdrop";

export const HEIGHTS_GROUND = {
  /** heights-deck: planks from 12 to 26, the wheel's foot at 19. */
  deck: 18.6,
  /** heights-dock: planks from 12 to 20; its end is at 45 of the picture. */
  dock: 17.2,
  /** heights-roof: the pillow roof's crown, round: 10 to 15 in its middle. */
  roof: 12.8,
  /** heights-crossing: the path on the port's turf. The turf ends lower down
   *  the nearer the bridge, so the row stands on the path itself; the street
   *  lamp's foot, at 21, is behind it. */
  crossing: 19,
  /** heights-field, the back row, by the pond (its near edge is at 12). */
  fieldBack: 13,
  /** heights-field, the front row: the turf's edge is at 3. */
  fieldFront: 7,
  /** heights-observatory: the floor, 0 to 9, Professor Nebula's rug at 6;
   *  the wall meets it at 13. */
  observatory: 6.4,
  /** heights-bridge, this side: the path, the perch post's foot at 20. */
  bridgeNear: 20.4,
  /** heights-bridge, the mortar's side: the path. Lower down the turf ends
   *  sooner: at 21 it begins at x 71 of the panel, so nobody stands left
   *  of 74. */
  bridgeFar: 21,
  /** heights-nest: on the bed (its top is 33 to 40, 34 in front). */
  nestBed: 34.4,
  /** … the clear strip of floor between the bed's foot (at 27)
   *  and the open front edge (at 16 in the middle, 20 at x 21 and 79). */
  nestDeck: 22.6,
  /** … the mortar on its medallion, a little nearer than that row. */
  nestMortar: 20.6,
  /** … the landing at the stairs' foot, 0 to 9. */
  nestLanding: 6.8,
  /** heights-balcony and -lookout: the marble, 0 to 20; its round end is at
   *  the left, so nobody stands left of 36. */
  balcony: 13,
  /** heights-balcony: the ship's deck, in percent of the picture; its near
   *  side (the prop heights-hull) covers the feet. */
  shipDeck: 16,
  /** plaza-fountain: the paving behind the fountain's foot. */
  plaza: 20,
} as const;

/** Where the ship's near side lies in heights-balcony, in the frame's units
 *  (its picture, heights-hull, is painted to this). */
export const SHIP_SIDE = {
  x: 540,
  y: 700,
  w: 832,
  h: 198,
} as const satisfies SceneBox;

/** … and as a prop's spot in that picture. */
export const SHIP_SIDE_SPOT = {
  x: (100 * (SHIP_SIDE.x + SHIP_SIDE.w / 2)) / FRAME.w,
  bottom: 100 - (100 * (SHIP_SIDE.y + SHIP_SIDE.h)) / FRAME.h,
  height: (100 * SHIP_SIDE.h) / FRAME.h,
} as const;
