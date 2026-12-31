/**
 * The frame both Plaza Reels share (README.md here). The Plaza runs held
 * sideways, so it is filmed on a page just wider than high, at 2x, and the
 * page's middle 1080 x 1920 pixels are the Reel: a crop, never a stretch.
 */
export { FPS } from "../../app-store/preview/film";
export const REEL = { width: 1080, height: 1920 };
/** Where footage, large pictures and finished videos go (never committed). */
export const OUT = process.env.REEL_OUT ?? "instagram-clips/plaza-january";

const SCALE = 2;
export const PAGE = { width: 972, height: REEL.height / SCALE, scale: SCALE };
export const PART = {
  x: (PAGE.width - REEL.width / SCALE) / 2,
  y: 0,
  width: REEL.width / SCALE,
  height: PAGE.height,
};
