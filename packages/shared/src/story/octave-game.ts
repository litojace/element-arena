/**
 * The Octave, the finale's fourth stage (docs/story/finale.md, "T4"): the
 * seven Keepers each play their note once, and playing it with them takes
 * the one move their raid taught. Its numbers, where everything on the floor
 * is, and what a room tells the game about it; what each note asks is the
 * server's (apps/server/src/story/floor/octave/).
 */
import { OCTAVE_NOTES, OCTAVE_RING, noteSpot } from "./octave.js";

/** The two you hit: fighters with a `body` and no kit of their own. */
export const OCTAVE_BUBBLE_ID = "octave-bubble";
export const OCTAVE_FIZZ_ID = "octave-fizz";

export const OCTAVE = {
  /** You and Fawnfare wait here, in the middle, below its name plate's way. */
  start: { x: OCTAVE_RING.x, y: OCTAVE_RING.y },
  /** The beat Fawnfare walks to (s): a note is two bars of four. */
  beat: 7 / 8,
  /** The Keeper and its spot light up (s), then your move has this long (s). */
  see: 2,
  move: 4,
  /** A note is heard for at least this long before the next, on the beat (s). */
  hear: 1,
  /** A miss hums sour this long (s), then the same note comes again. */
  sour: 1,
  /** After TI the chord hangs, and nothing comes (s). */
  hang: 2.5,
  /** From this miss at one note on, its radii and its times grow by these. */
  wide: { from: 2, radius: 4 / 3, time: 3 / 2 },

  /** DO, Cragmuff: stand under the meteor (px, s after its mark). */
  meteor: { radius: 125, lands: 3.2 },
  /** RE, Tidelotl: pop the bubble (your hits; px/s along the ring). */
  bubble: { hits: 3, drift: 40 },
  /** MI, Inkpurr: three lanterns fall; be under the one with a shadow (px, s). */
  lanterns: { apart: 130, radius: 60, falls: 2.5 },
  /**
   * FA, Snoozaku: four pads round the spot; one shows its rune while you
   * watch, then all are blank. Standing on one this long is choosing it. A
   * pad you only run across is not: the slowest fighter is over the widest
   * one within this (px, s).
   */
  runes: { pads: 4, off: 90, radius: 56, shown: 1.5, stand: 0.6 },
  /** SOL, Prismell: stand in the light and aim it at Lumoth (px, radians, s). */
  light: {
    radius: 65,
    within: (20 * Math.PI) / 180,
    seconds: 1,
    /** Where Lumoth stands: on the open side, clear of the last pads. */
    lumoth: { x: 790, y: 815 },
  },
  /** LA, Lumiwick: hold the ring through one gale (px, s, px/s). */
  gale: { radius: 65, hold: 2, from: 0.9, seconds: 1, push: 220 },
  /**
   * TI, Storm Twins: hit Fizz when the ribbon is brightest. `full` after it
   * began to brighten, and how far from that still counts (s). A bolt from
   * the note before doesn't count for this long (s).
   */
  ribbon: { full: 2, within: 0.5, stray: 0.4 },
} as const;

/** Your party, by the wall: clear of the Keepers, of what they say over their heads, and of every note's floor. */
export const OCTAVE_PARTY = [
  { champion: "lumoth", ...OCTAVE.light.lumoth },
  { champion: "cindrake", x: 505, y: 125 },
  { champion: "auralynx", x: 1095, y: 125 },
] as const;

/**
 * What the room is doing: `see` a Keeper lights its spot, `do` your move is
 * on, `ring` the note sounded, `sour` it was missed, `hang` all seven are
 * held and nothing comes.
 */
export type OctaveStep = "see" | "do" | "ring" | "sour" | "hang";

/** The Octave as every snapshot tells it (StorySnapshot.octave). */
export interface OctaveSnapshot {
  /** Whose note it is, 0 (DO) to 6 (TI). */
  note: number;
  step: OctaveStep;
  /** The room's time the step began. */
  since: number;
  /** Times this note was missed. */
  misses: number;
  /** Which of several is right (the lantern, the rune while it shows), or which way the gale blows. */
  pick?: number;
  /** How far your move has come, 0 to 1 (hits on the bubble, the light, the ring). */
  done?: number;
}

/** How much wider and longer a note is after `misses` at it. */
export const octaveEase = (misses: number) =>
  misses >= OCTAVE.wide.from
    ? { radius: OCTAVE.wide.radius, time: OCTAVE.wide.time }
    : { radius: 1, time: 1 };

/** Straight out from the ring's middle through a spot. */
function outward(note: number) {
  const spot = noteSpot(note);
  return {
    x: (spot.x - OCTAVE_RING.x) / OCTAVE_RING.radius,
    y: (spot.y - OCTAVE_RING.y) / OCTAVE_RING.radius,
  };
}
/** `along` px clockwise round the ring from a spot, in a straight line. */
export function besideSpot(note: number, along: number) {
  const spot = noteSpot(note),
    out = outward(note);
  return { x: spot.x - out.y * along, y: spot.y + out.x * along };
}
const LANTERN_NOTE = OCTAVE_NOTES.findIndex((n) => n.name === "MI");
const RUNE_NOTE = OCTAVE_NOTES.findIndex((n) => n.name === "FA");
const TWINS_NOTE = OCTAVE_NOTES.findIndex((n) => n.name === "TI");
const GALE_NOTE = OCTAVE_NOTES.findIndex((n) => n.name === "LA");

/** Where the three lanterns fall: the spot, and one either side of it. */
export const lanternSpots = () =>
  [-1, 0, 1].map((i) => besideSpot(LANTERN_NOTE, i * OCTAVE.lanterns.apart));
/** The four pads, in a square round the spot. */
export function runePads() {
  const spot = noteSpot(RUNE_NOTE);
  const { pads, off } = OCTAVE.runes;
  return Array.from({ length: pads }, (_, i) => {
    const turn = ((i + 0.5) / pads) * Math.PI * 2;
    return {
      x: spot.x + Math.cos(turn) * off,
      y: spot.y + Math.sin(turn) * off,
    };
  });
}
/** Fizz floats on the spot; Crackle past it, the ribbon between them. */
export const fizzSpot = () => noteSpot(TWINS_NOTE);

/** Which way the gale blows (a unit vector): along the ring, either way. */
export function galeWay(pick: number) {
  const a = besideSpot(GALE_NOTE, 0),
    b = besideSpot(GALE_NOTE, pick ? 1 : -1);
  return { x: b.x - a.x, y: b.y - a.y };
}
/**
 * How hard the gale pushes now (px/s), for the room and the player's own
 * screen: walking into it at any champion's speed holds your place.
 */
export function galePush(
  told: OctaveSnapshot | undefined,
  time: number,
): { x: number; y: number } | undefined {
  if (told?.note !== GALE_NOTE || told.step !== "do" || told.pick === undefined)
    return undefined;
  const { from, seconds, push } = OCTAVE.gale;
  const age = time - told.since - from;
  if (age < 0 || age >= seconds) return undefined;
  const way = galeWay(told.pick);
  return { x: way.x * push, y: way.y * push };
}

/** A clean run (s), from the bell to the end: each note's own beats. */
export const octaveSeconds = () =>
  OCTAVE_NOTES.length * (OCTAVE.see + OCTAVE.move + OCTAVE.hear) + OCTAVE.hang;
