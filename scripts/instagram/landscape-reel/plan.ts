/**
 * The sideways Reel's frame, in numbers (README.md here): the upright file,
 * the picture laid on its side in it, where the match and its panel sit, and
 * where Instagram draws over them.
 */
import { COVER } from "../../tiktok/safe-zone";

export { FPS } from "../../app-store/preview/film";
/** Where the footage and the films go (not committed). */
export const OUT = process.env.REEL_OUT ?? "landscape-reel";

/** The file as the phone shows it, upright. */
export const UPRIGHT = COVER;
/** The picture as the viewer sees it once the phone is turned. */
export const WIDE = { width: UPRIGHT.height, height: UPRIGHT.width } as const;

/**
 * The viewer turns the phone's top to the left (anticlockwise), so the
 * picture lies turned clockwise in the file: its left edge at the phone's
 * top, its top edge along the phone's right side.
 */
export const LAID = 90;

/** An iPad's shape, 4:3, against the phone's foot, where Instagram's caption
 * lies: only the court's edge is under it. */
export const MATCH = { x: 480, y: 0, width: 1440, height: 1080 } as const;

/**
 * What Instagram draws over, in the upright file (px), from ../reel-page.ts
 * KEEP: the header, the caption and the buttons beside it.
 */
export const COVERED = {
  header: { x: 0, y: 0, width: 1080, height: 270 },
  caption: { x: 0, y: 1590, width: 1080, height: 330 },
  buttons: { x: 940, y: 900, width: 140, height: 690 },
} as const;
/** The bottom 35 % that Meta's advice for ads is said to keep free. */
export const ADS_FOOT = 672;
/** A tall phone may trim this much off the file's long sides (6 %). */
export const TRIM = 65;

type Rect = { x: number; y: number; width: number; height: number };
/** A rectangle of the upright file, as it lies in the turned picture. */
export const turned = ({ x, y, width, height }: Rect): Rect => ({
  x: y,
  y: UPRIGHT.width - x - width,
  width: height,
  height: width,
});

/** Where the panel's words may be: past the header, inside the trim. */
export const PANEL = {
  x: COVERED.header.height,
  y: TRIM,
  width: MATCH.x - COVERED.header.height - 14,
  height: WIDE.height - 2 * TRIM,
} as const;

/** Where the end card's words may be: clear of all three, inside the trim. */
export const END_KEEP = {
  left: COVERED.header.height,
  top: UPRIGHT.width - COVERED.buttons.x,
  right: WIDE.width - COVERED.caption.height,
  bottom: WIDE.height - TRIM,
} as const;

/** The take choose.ts looks for (s). */
export const TAKE = {
  shortest: 26,
  longest: 34,
  /** Nobody falls before this. */
  allFour: 6,
  /** From one ultimate's cast to the next: about 1.3 s of show, 1.5 of fight. */
  betweenUlts: 2.8,
  betweenFalls: 2,
  /** Share of the time somebody hurt stays in the healing spring they opened. */
  inSpring: 0.85,
  /** Ticks into the ultimate that the film opens on. */
  intoUlt: 8,
};

/** How long the winner stands there after the last blow (s). */
export const AFTER = 2;

/** The winner's victory, alone (3 s), and then the podium with all four (s). */
export const WINNER_SECONDS = 5.5;

/** The filmed page, in points: an iPad's shape, small enough that the names
 * and numbers over the fighters read on a phone. */
const SCALE = 2;
export const PAGE = {
  width: MATCH.width / SCALE,
  height: MATCH.height / SCALE,
  scale: SCALE,
};
/** The end card (s). */
export const END_SECONDS = 2.2;
