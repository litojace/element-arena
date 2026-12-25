/** What one fight of a 2.0 Reel is (README.md here): the data of scenes.ts. */
import type { Battle } from "../../app-store/preview/battle-sim";
import type { BossCue } from "./boss";

export type Scene = {
  /** The bots' seed, once a take is chosen by eye; cast.ts tries many without. */
  seed?: number;
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  /** Frames of play before filming (the art loads, the bots close in). */
  warm: number;
  /** A cue below 0 s falls in the warm-up: a slow skill lands in the picture. */
  cues: [seconds: number, seat: string, slot: number][];
  /** A raid boss's attacks in the shot (boss.ts). */
  boss?: BossCue;
  /** World units a fighter may roam from where it starts (leash.ts). */
  leash?: number;
  /** The fighters only use their basic attack: the boss's own art leads. */
  basicsOnly?: true;
  /** A fighter's hit the shot is about, and when it must land (s). */
  lands?: { ability: string; from: number; to: number };
  /** The world height the picture shows, at the closest and the widest. */
  camera: {
    closest: number;
    widest: number;
    /** Whom it keeps in the middle (default the whole party). */
    follow?: "boss";
  };
  /** Whether ultimates' names show: only where they stand clear of every face. */
  ultNames: boolean;
};
