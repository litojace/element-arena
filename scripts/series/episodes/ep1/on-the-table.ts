/**
 * What stands on the room's table and round it, from the first knock until they
 * set out: one place each for all scenes and lenses. Nobody moves the box or the
 * letters in that time; so neither does a cut.
 */
import type { View } from "../../engine/camera";
import { BOX_AT } from "../../props/furniture";
import { LISTENS, POST_AT } from "../../props/lid-poses";
import { onTable } from "./box-views";

/** All of it is so much further to the right than where he first listened
 *  (lid-poses.ts). */
export const ALONG = 15;
export const BOX_STANDS = { x: LISTENS.box + ALONG, y: BOX_AT.y } as const;
export const BOX_SEEN = onTable(BOX_STANDS, 0);
/** The bundle that a short courier stands on: at the box's right end. */
export const LETTERS_STAND = { x: POST_AT.x + ALONG, y: POST_AT.y } as const;
/** The chestnut, once a paw has let go of it: before the letters' right half, and
 *  in the nearest picture whole. */
export const NUT_LIES = { x: 691, y: 573 } as const;
/** On the floor behind the table's left end, its side to the box. */
export const MOSSLOTHS_X = 485;
/** Where Pyranda winds himself into a ball, his bag by him. */
export const BALLS_X = 756;
/** The ball is so far to his side, in rig units: the letters and the chestnut
 *  show past it. */
export const BALL_ASIDE = 11;
/** All of it, and all three of them: the one wide lens before and after the near
 *  one, so that each thing is as large, and at the same place in the picture. */
export const TABLE_SEEN: View = { x: 642, y: 462, zoom: 2.4 };
