/** What one fight of a 2.0 Reel is (README.md here): the data of scenes.ts. */
import type { Battle, Cue } from "../../app-store/preview/battle-sim";
import type { BossCue } from "./boss";
import type { Script } from "./script";

/**
 * The fewest frames a fight is played before its film: in the first 28 the
 * client still shows the court it opened on, not the fight.
 */
export const WARM_UP = 40;

/** Where the camera is at a second of the film, and the world height it shows. */
export type Look = [seconds: number, x: number, y: number, high: number];

export type Scene = {
  /** The bots' seed, once a take is chosen by eye; cast.ts tries many without. */
  seed?: number;
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  /** Frames of play before filming, WARM_UP or more (the bots close in). */
  warm: number;
  /** A cue below 0 s falls in the warm-up: a slow skill lands in the picture. */
  cues: [seconds: number, seat: string, slot: number, at?: Cue["at"]][];
  /** What every fighter does, second by second (script.ts); then the cues and
   * the footwork below are not used. */
  script?: Script;
  /** The share of its health each comes with, by seat (all of it). */
  health?: number[];
  /** A raid boss's attacks in the shot (boss.ts). */
  boss?: BossCue;
  /** World units a fighter may roam from where it starts (footwork.ts). */
  roam?: number;
  /** Till then (s) they all stand where they start, and hold their fire. */
  opens?: { steps: number; fire: number };
  /** The place a seat walks to as soon as it may step, if not its start. */
  homes?: Record<string, [x: number, y: number]>;
  /** When they all strike, together (s); they hold their blows between. */
  volleys?: number[];
  /** By seat: the seconds it takes to see a warning circle round it and walk
   * out; the others stay where they are (marks.ts). */
  leaves?: Record<string, number>;
  /** The one who leads the shot may walk into its foes. */
  charges?: true;
  /** The fighters only use their basic attack: the boss's own art leads. */
  basicsOnly?: true;
  /** The scene is about the one who leads it: it should come off well. */
  hero?: true;
  /** A fighter's hit the shot is about, and when it must land (s). */
  lands?: { ability: string; from: number; to: number };
  /** Every attack is heard, the plain ones too (quiet.ts). */
  aloud?: true;
  /** When its big moment is in the picture (s): a Reel puts it on a beat. */
  blow?: number;
  /** The world height the picture shows, at the closest and the widest. */
  camera: {
    closest: number;
    widest: number;
    /** Still over this spot of the court, slowly closing in; without one it
     * follows the whole party. */
    over?: [x: number, y: number];
    /** Or it goes from place to place (camera.ts). */
    path?: Look[];
  };
  /** Whether ultimates' names show: only where they stand clear of every face. */
  ultNames: boolean;
};
