/**
 * Someone, or something, on the player's side to keep alive (the rule
 * `escort`: docs/story/08-missing-rules.md, R4 and G9): chapter 4's mortar,
 * which never moves, and the finale's Fawnfare, who follows you. They are no
 * champions: a `Fighter.body` the room moves (apps/server/src/story/
 * escort.ts), whom some of the foes go for. At no health left the stage is
 * lost. Each one's numbers are its row here, from its chapter's design.
 */
import type { CharacterId, Fighter } from "../index.js";
import { STORY_LINES, type StoryLine } from "./lines.js";

export type StoryEscortId = Extract<
  NonNullable<Fighter["body"]>,
  "fawnfare" | "mortar"
>;

/** How one that follows the player walks, and calms down (px, px/s, s). */
export interface EscortWalk {
  /** It stands this far behind the player, away from the nearest foe. */
  behind: number;
  speed: number;
  /** Past `far` from the player, it catches up at `hurry`. */
  far: number;
  hurry: number;
  /** Held up this long, it is put back beside the player. */
  stuck: number;
  /**
   * The player stands still within `near`, with nobody hit for `quiet`: it
   * calms down, hums, and mends `heals` health a second.
   */
  calm: { near: number; still: number; quiet: number; heals: number };
}

export interface EscortRow {
  health: number;
  /**
   * Which foes go for it, by the order they come (the pattern repeats); the
   * others go for the player and the allies.
   */
  hunted: readonly boolean[];
  /** Where it stands all fight, if it never moves. */
  at?: { x: number; y: number };
  /** How it follows the player, if it does. */
  follows?: EscortWalk;
  /** A foe that hits it slows every foe this long (its squeak hurts them too). */
  squeak?: number;
  /** What is said when it has no health left, and the stage is lost. */
  lost?: StoryLine;
  /** The ally who stays by it, and how near. */
  guard?: { champion: CharacterId; within: number };
}

export const STORY_ESCORTS: Record<StoryEscortId, EscortRow> = {
  /**
   * Astrabun's mortar (chapter 4, "Pound Through the Night"). Its design
   * says 300 health, too little for zone 4's Echoes. The bots it is measured
   * with never think of the mortar, as a person would: nearly every game they
   * lose is lost by it. With the stage's seven Easy foes an Easy bot won 34
   * of 72 at 1,000 and a Normal one 55 (scripts/balance/story-stages.ts).
   */
  mortar: {
    health: 1000,
    hunted: [true, false],
    at: { x: 800, y: 450 },
  },
  /**
   * Fawnfare (the finale, "Shh"). Two allies keep the Echoes busy, so at
   * 300 health nobody ever lost it. At 80, over 96 games a level: Easy and
   * Normal won 85%, Hard 97%, the human-like bot 99%, with it above half in
   * 43, 40, 51 and 60%. The most it lost within one second was 45: never
   * all of it at once (docs/story-finale.md, "Balance").
   */
  fawnfare: {
    health: 80,
    hunted: [true, true, false],
    follows: {
      behind: 90,
      speed: 250,
      far: 200,
      hurry: 320,
      stuck: 0.5,
      calm: { near: 120, still: 0.5, quiet: 2, heals: 6 },
    },
    squeak: 0.4,
    lost: STORY_LINES.finaleHid,
    guard: { champion: "auralynx", within: 120 },
  },
};

/** What was said as a stage was lost with its escort, if this is such a line. */
export const escortLostLine = (message = ""): StoryLine | undefined =>
  Object.values(STORY_ESCORTS).find(({ lost }) => lost === message)?.lost;

/** What it is doing: `calm`, it hums and mends (only one that follows). */
export type EscortStep = "stand" | "follow" | "calm";

/** What a snapshot says of the escort, beside its fighter's own health. */
export interface EscortSnapshot {
  /** Its fighter's id. */
  id: string;
  body: StoryEscortId;
  /** Its whole health: it isn't a champion's. */
  health: number;
  step: EscortStep;
  /** The room's time the step began. */
  since: number;
  /** The room's time it was last hit (not before its first hit). */
  hitAt?: number;
}
