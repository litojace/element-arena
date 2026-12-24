/**
 * The version 1.1 Reel's plan (README.md here): its shots in order, whom
 * each films and from where, and the beat each cut lands on. Read by every
 * step: filming, the words, the edit and the sound.
 */
import type { Seat } from "../../effect-sheets/stage";
import { COVER } from "../../tiktok/safe-zone";

export const FPS = 30;
/** Where the footage, words and videos go (not committed). */
export const OUT = process.env.REEL_OUT ?? "update-reel";

/** The page filmed: landscape, as the game runs, at 2x; the Reel shows its middle. */
export const PAGE = { width: 1100, height: COVER.height / 2, scale: 2 };
export const PART = {
  x: (PAGE.width - COVER.width / 2) / 2,
  y: 0,
  width: COVER.width / 2,
  height: COVER.height / 2,
};

export type ShotName =
  "gift" | "supernova" | "globe" | "thunder" | "doughnut" | "end";
/** What sets a shot's effect off; an aura is there all along. */
export type Start = "entrance" | "victory" | "ultimate" | "none";
export type Shot = {
  shot: ShotName;
  /** Beats of the song it stays (song.ts). */
  beats: number;
  court: string;
  /** Where the first fighter stands (world units), clear of the court's props. */
  at: [number, number];
  seats: Seat[];
  start: Start;
  /** The filmed frame its effect starts on: below 0, before the first one. */
  startAt: number;
  /** World height the picture shows, and the camera's step from the first fighter. */
  height: number;
  shift: { x: number; y: number };
  /** The first fighter walks in to `at`, from this far left of it, at this
   *  share of its speed. */
  walkIn?: { from: number; pace: number };
};

/** One fighter in the middle, seen from the front, wearing one piece. */
const alone = (champion: string, look: Record<string, string>): Seat[] => [
  { id: "me", champion, dx: 0, dy: 0, facing: "front", look },
];

/** One more, a step behind the first and to one side, in an aura of its own. */
const beside = (champion: string, dx: number, aura: string): Seat => ({
  id: champion,
  champion,
  dx,
  dy: -80,
  facing: "front",
  look: { aura },
});

export const SHOTS: Shot[] = [
  {
    shot: "gift",
    beats: 6,
    court: "shifting-ruins",
    at: [360, 520],
    seats: alone("astrabun", { entrance: "candy-entrance" }),
    start: "entrance",
    startAt: -4,
    height: 330,
    shift: { x: 0, y: -65 },
  },
  {
    shot: "supernova",
    beats: 6,
    court: "crystal-hollow",
    at: [280, 560],
    seats: alone("lumoth", { victory: "galaxy-victory" }),
    start: "victory",
    startAt: 3,
    height: 540,
    shift: { x: -2, y: -78 },
  },
  {
    shot: "globe",
    beats: 6,
    court: "frostbite-lake",
    at: [400, 540],
    seats: alone("glacelle", { victory: "winter-victory" }),
    start: "victory",
    startAt: 3,
    height: 400,
    shift: { x: 0, y: -52 },
  },
  {
    shot: "thunder",
    beats: 6,
    court: "neon-rooftop",
    at: [330, 560],
    seats: [
      { id: "me", champion: "voltkit", dx: 0, dy: 0 },
      { id: "foe", champion: "cindrake", dx: 30, dy: -165, team: 1 },
    ],
    start: "ultimate",
    startAt: -14,
    height: 620,
    shift: { x: -2, y: -170 },
  },
  {
    shot: "doughnut",
    beats: 6,
    court: "ember-forge",
    // A patch without the kitchen floor's sprinkles: one alone reads as a
    // stray mark.
    at: [390, 460],
    // Not Pyranda, whose sweat drop and wavy mouth stay on in every mood.
    seats: [
      {
        id: "me",
        champion: "coilemur",
        dx: 0,
        dy: 0,
        look: { aura: "candy-aura" },
      },
    ],
    walkIn: { from: 100, pace: 0.55 },
    // No finale worn: its own dance for a won round.
    start: "victory",
    startAt: 34,
    height: 260,
    shift: { x: 0, y: -42 },
  },
  {
    // More of the auras, under the end card.
    shot: "end",
    beats: 7,
    court: "classic",
    at: [320, 500],
    seats: [
      ...alone("voltkit", { aura: "spark-aura" }),
      beside("tidefin", -61, "tidal-aura"),
      beside("sunbara", 61, "nightmote"),
    ],
    start: "none",
    startAt: 0,
    height: 380,
    shift: { x: 0, y: -108 },
  },
];
export function shotOf(name: ShotName) {
  const shot = SHOTS.find((s) => s.shot === name);
  if (!shot)
    throw new Error(`update-reel: no shot "${name}" in SHOTS (plan.ts)`);
  return shot;
}
