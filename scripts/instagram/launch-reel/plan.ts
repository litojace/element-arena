/**
 * The launch Reel's plan (README.md here): the frame's layout, the shots in
 * order with their length and words, and how the camera may frame each.
 * Read by every step: casting, filming, the words, the edit and the sound.
 */
import { COVER } from "../../tiktok/safe-zone";

export const FPS = 30;
/** Where the footage, words and videos go (not committed). */
export const OUT = process.env.REEL_OUT ?? "launch-reel";

/**
 * The game's picture in the 1080 x 1920 frame: full width, two thirds of
 * the height. Its words sit in the band above it; the band below is where
 * Instagram draws the account's name and caption.
 */
export const PICTURE = { x: 0, y: 400, width: COVER.width, height: 1280 };

/**
 * The page filmed: landscape (the game runs no other way), at 2x, and the
 * part of it the Reel shows, the middle, in CSS px.
 */
export const PAGE = { width: 720, height: 640, scale: 2 };
export const CROP = {
  width: PICTURE.width / PAGE.scale,
  height: PICTURE.height / PAGE.scale,
};
/** The filmed part of the page: its middle. */
export const PART = {
  x: (PAGE.width - CROP.width) / 2,
  y: (PAGE.height - CROP.height) / 2,
  ...CROP,
};

/**
 * World units kept clear round the fighters: bodies, names and health bars,
 * and above them the shot's line, which hangs over the picture's top edge.
 */
export const ROOM = { side: 95, top: 205, bottom: 90 };

export type ShotName = "hook" | "duel" | "raid" | "spire" | "fighters" | "end";
export type FightName = "hook" | "duel" | "raid" | "spire";

/** How far the camera may stand: the world height the picture shows. */
export type Framing = {
  closest: number;
  widest: number;
  /** A spot on the court kept in view too, as a fighter's is (world units). */
  landmark?: { x: number; y: number };
  /** Ultimates' names this much higher, or lower below 0 (world units). */
  liftNames?: number;
};
export const FRAMING: Record<FightName, Framing> = {
  // Lower, so Sunfire Pillar's name never slides under the news.
  hook: { closest: 640, widest: 880, liftNames: -32 },
  // Kraken Grasp's name would run into WALL SLAM! beside it.
  duel: { closest: 510, widest: 820, liftNames: 36 },
  raid: { closest: 760, widest: 980 },
  // The floor's number, inlaid at the court's middle (800, 450): never cut.
  spire: { closest: 640, widest: 900, landmark: { x: 830, y: 450 } },
};

/**
 * A shot: the frame of its film it starts on (default 0), and the beat of
 * the song the cut to the next one lands on (song.ts). The last has its
 * length instead.
 */
export type ReelShot = { shot: ShotName; from?: number } & (
  { cutOn: number } | { seconds: number }
);
/** Crossfade between shots, in frames, inside each shot's length; its middle is the cut. */
export const FADE_FRAMES = 9;
export const FADE = FADE_FRAMES / FPS;
/**
 * Each film starts a few frames in, so that its big hit, too, lands on the
 * beat: WALL SLAM, the braziers and the first chestnuts, Electromagnet.
 */
export const SHOTS: ReelShot[] = [
  { shot: "hook", cutOn: 10 },
  { shot: "duel", from: 5, cutOn: 24 },
  { shot: "raid", from: 8, cutOn: 36 },
  { shot: "spire", from: 3, cutOn: 48 },
  { shot: "fighters", cutOn: 61 },
  { shot: "end", seconds: 4.2 },
];
