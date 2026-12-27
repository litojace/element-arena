/** What one fight of a 2.0 Reel is (README.md here): the data of scenes.ts. */
import type { Battle, Cue } from "../../app-store/preview/battle-sim";
import type { Aside } from "../launch-reel/boss-numbers";
import type { BossCue } from "./boss";
import type { RealRound } from "./round";
import type { Script } from "./script";
import type { Slow } from "./slow-motion";

/**
 * The fewest frames a fight is played before its film: in the first 28 the
 * client still shows the court it opened on, not the fight.
 */
export const WARM_UP = 40;

/** Where the camera is at a second of the film, and the world height it shows. */
export type Look = [seconds: number, x: number, y: number, high: number];

/** The least and the most. */
export type Span = readonly [least: number, most: number];

/** Whom the camera keeps in the picture from a second of the film on. */
export type Keep = {
  from: number;
  who: [first: string, ...others: string[]];
  /** The world height it shows at the closest; else the scene's own. */
  closest?: number;
  /** Room beside the first of them (world units): how far its swing reaches. */
  reach?: number;
  /** Where in the picture the first of them may be, as shares of it (LEADS in
   * camera.ts, if left out): the others get what room that leaves. */
  leads?: { x?: Span; y?: Span };
};

export type Scene = {
  /** The bots' seed, once a take is chosen by eye; cast.ts tries many without. */
  seed?: number;
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  /** Its end in slow motion (slow-motion.ts), a moment within those. */
  slow?: Slow;
  /** Frames of play before filming, WARM_UP or more (the bots close in). */
  warm: number;
  /** A cue below 0 s falls in the warm-up: a slow skill lands in the picture. */
  cues: [seconds: number, seat: string, slot: number, at?: Cue["at"]][];
  /** A real round, joined on its way (round.ts): the cues, the footwork and the
   * script below are not used, and cast.ts keeps it as it is. */
  round?: RealRound;
  /** What every fighter does, second by second (script.ts); then the cues and
   * the footwork below are not used. */
  script?: Script;
  /** The seat through whose eyes it is filmed: its fighter is the player's own,
   * and what only that phone is sent is in the picture (dream.ts). The first
   * if left out; a real round has its own (round.ts). */
  sees?: string;
  /** When (s) the Dreamer calls the sign of Snoozaku's code the party is on
   * (dream.ts); left out, as the game's stand-in does. */
  calls?: number[];
  /** The share of its health each comes with, by seat (all of it). */
  health?: number[];
  /** A raid boss's attacks in the shot (boss.ts). */
  boss?: BossCue;
  /** World units a fighter may roam from where it starts (footwork.ts). */
  roam?: number;
  /** Till then (s) they all stand where they start, and hold their fire. */
  opens?: { steps: number; fire: number };
  /** By seat: the seconds it takes to see a warning circle round it and walk
   * out; the others stay where they are (marks.ts). */
  leaves?: Record<string, number>;
  /** The fighters only use their basic attack: the boss's own art leads. */
  basicsOnly?: true;
  /** A real fight: everybody is at it all the time (busy.ts), and all of it is
   * heard (quiet.ts). */
  live?: true;
  /** The scene is about the one who leads it: it should come off well. */
  hero?: true;
  /** A fighter's hit the shot is about, and when it must land (s). */
  lands?: { ability: string; from: number; to: number };
  /** When its big moment is in the picture (s): a Reel puts it on a beat. */
  blow?: number;
  /** Those (by seat) whose hits don't float up a number (bare-fight.ts). */
  quiet?: readonly string[];
  /** Where each one's numbers on the boss come up, by seat
   * (launch-reel/boss-numbers.ts). */
  aside?: Aside;
  /** The fighters' names and health over them, so many times the game's size. */
  plates?: number;
  /** When its boss's name and health bar come (s); without it, never. */
  bossBar?: number;
  /** When they are gone again (s): for a picture without them at its end. */
  bossBarUntil?: number;
  /** The world height the picture shows, at the closest and the widest. */
  camera: {
    closest: number;
    widest: number;
    /** Still over this spot of the court, slowly closing in; without one it
     * follows the whole party. */
    over?: [x: number, y: number];
    /** Or it goes from place to place (camera.ts). */
    path?: Look[];
    /** Or it keeps those seats in the picture, from that second on: the first
     * one always, the others as far as the widest view goes (camera.ts). */
    keeps?: Keep[];
  };
};
