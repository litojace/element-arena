/**
 * What the six Reels of update 2.0 share (README.md here): the frame, the
 * phone screen they are filmed on and where the files go. The game only
 * runs held sideways, so a fight is filmed on a landscape touch screen,
 * 960 points high at 2x, and its middle 1080 x 1920 pixels are the Reel: a
 * crop at the game's own shape, never a stretch.
 */
import { COVER } from "../../tiktok/safe-zone";

export { FPS } from "../../app-store/preview/film";
export const REEL = COVER;
/** Where the footage, words and videos go (not committed). */
export const OUT = process.env.REEL_OUT ?? "reels-2-0";

const SCALE = 2;
/** The filmed page, in points: just wider than high, so still landscape. */
export const PAGE = { width: 972, height: REEL.height / SCALE, scale: SCALE };
/** The part of it the Reel shows: its middle. */
export const PART = {
  x: (PAGE.width - REEL.width / SCALE) / 2,
  y: 0,
  width: REEL.width / SCALE,
  height: PAGE.height,
};
