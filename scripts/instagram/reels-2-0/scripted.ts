/** Makes a scene (scene.ts) of a scripted fight's actors, court and camera. */
import type { Battle } from "../../app-store/preview/battle-sim";
import type { BossCue } from "./boss";
import { FPS } from "./plan";
import type { Look, Scene } from "./scene";
import type { Act, Place } from "./script";

export type Actor = {
  name: string;
  champion: string;
  /** Clear of the court's walls: at y 880 and below nobody can walk off. */
  starts: Place;
  acts: Act[];
  /** pvp: 0 with the first one, 1 against it. */
  side?: 0 | 1;
  /** The share of its health it comes with, hurt already (all of it). */
  health?: number;
  /** It may be knocked out; anybody else is kept standing. */
  falls?: true;
};
export type Fight = {
  /** Who fights whom: a raid boss, or two sides on a court. */
  on: { boss: string; cue: BossCue } | { arena: string; mode?: "ffa" };
  /** The first is the one the shot is about, or whom the boss goes for. */
  actors: Actor[];
  seconds: number;
  /** Seconds into the round as the film opens: a court's tricks go by the
   *  round's clock (packages/shared ARENAS). */
  opens?: number;
  /** Its plain attacks are heard too (quiet.ts). */
  aloud?: true;
  /** When its big moment is in the picture (s). */
  blow: number;
  /** Where the camera goes: it follows the story. */
  path: Look[];
};

/** Nobody else is knocked out: health never falls below this share. */
const STANDS = 0.3;

export function scripted(fight: Fight): Scene {
  const { on, actors, seconds, blow, path, opens = 50 / FPS } = fight;
  const high = path.map((look) => look[3]);
  const cast: Pick<Battle, "level" | "fighters" | "floors" | "starts"> = {
    level: "easy",
    fighters: actors.map((a) => [a.name, a.champion]),
    floors: actors.map((a) => (a.falls ? 0 : STANDS)),
    starts: actors.map((a) => a.starts),
  };
  return {
    // The script leaves nothing to a bot's dice.
    seed: 1,
    battle:
      "boss" in on
        ? { kind: "raid", boss: on.boss, ...cast }
        : {
            kind: "pvp",
            mode: on.mode ?? "teams",
            arena: on.arena,
            // In a free-for-all everybody stands alone.
            sides: on.mode ? undefined : actors.map((a) => a.side ?? 0),
            ...cast,
          },
    boss: "boss" in on ? on.cue : undefined,
    seconds,
    warm: Math.round(opens * FPS),
    cues: [],
    script: actors.map((a) => a.acts),
    health: actors.map((a) => a.health ?? 1),
    blow,
    aloud: fight.aloud,
    camera: {
      widest: Math.max(...high),
      closest: Math.min(...high),
      path,
    },
    ultNames: false,
  };
}
