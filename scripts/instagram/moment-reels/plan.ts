/** What every moment Reel shares (README.md here): its size, its frame rate
 * and where its files go (not committed). */
import { COVER } from "../../tiktok/safe-zone";

export const FPS = 30;
export const OUT = process.env.REEL_OUT ?? "moment-reels";
/** The whole picture, and the browser page filmed for it (CSS px at 2x). */
export const PICTURE = COVER;
export const PAGE = { width: 540, height: 960, scale: 2 };
/** The page the fight is opened on: the game only starts sideways. */
export const OPENS_ON = { width: 960, height: 540, scale: 2 };
/** Frames played before a film starts: the client shows the court it opened
 * on for the first 28. */
export const WARM_UP = 40;
/** Seconds filmed after the last blow: the end card stands over them. */
export const AFTER = 6;
