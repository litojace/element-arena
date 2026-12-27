/** Makes a scene (scene.ts) of a scripted fight's actors, court and camera. */
import type { Battle } from "../../app-store/preview/battle-sim";
import type { BossCue } from "./boss";
import type { Look, Scene } from "./scene";
import type { Act, Place } from "./script";
import type { Slow } from "./slow-motion";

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
  on: { boss: string; cue: BossCue } | { arena: string };
  /** The first is the one the shot is about, or whom the boss goes for. */
  actors: Actor[];
  seconds: number;
  /** Its end in slow motion (scene.ts). */
  slow?: Slow;
  /** When its big moment is in the picture (s). */
  blow: number;
  /** Where the camera goes: it follows the story. */
  path: Look[];
  /** The dice its skirmishers are given, once chosen by eye (1); "any": cast.ts
   * tries many. */
  seed?: number | "any";
  /** Frames it has gone on for as the film opens (50): more where its boss is
   * to land its first blow at once. */
  warm?: number;
  /** A real fight (scene.ts): every actor needs its ground (`fight`). */
  live?: true;
  /** Through whose eyes it is filmed, and when the Dreamer calls (scene.ts). */
  sees?: string;
  calls?: number[];
  /** Whose hits don't float up a number (scene.ts). */
  quiet?: readonly string[];
  /** Where each one's numbers on the boss come up (scene.ts). */
  aside?: Scene["aside"];
  /** When its boss's health bar comes (s; scene.ts). */
  bossBar?: number;
  /** When that is gone again (s; scene.ts). */
  bossBarUntil?: number;
};

/** Nobody else is knocked out: health never falls below this share. */
const STANDS = 0.3;

export function scripted(fight: Fight): Scene {
  const {
    on,
    actors,
    seconds,
    slow,
    blow,
    path,
    seed = 1,
    live,
    warm = 50,
    sees,
    calls,
    quiet,
    aside,
    bossBar,
    bossBarUntil,
  } = fight;
  const high = path.map((look) => look[3]);
  const cast: Pick<Battle, "level" | "fighters" | "floors" | "starts"> = {
    level: "easy",
    fighters: actors.map((a) => [a.name, a.champion]),
    floors: actors.map((a) => (a.falls ? 0 : STANDS)),
    starts: actors.map((a) => a.starts),
  };
  return {
    seed: seed === "any" ? undefined : seed,
    battle:
      "boss" in on
        ? { kind: "raid", boss: on.boss, ...cast }
        : {
            kind: "pvp",
            arena: on.arena,
            mode: "teams",
            sides: actors.map((a) => a.side ?? 0),
            ...cast,
          },
    boss: "boss" in on ? on.cue : undefined,
    live,
    sees,
    calls,
    quiet,
    aside,
    bossBar,
    bossBarUntil,
    seconds,
    slow,
    warm,
    cues: [],
    script: actors.map((a) => a.acts),
    health: actors.map((a) => a.health ?? 1),
    blow,
    camera: {
      widest: Math.max(...high),
      closest: Math.min(...high),
      path,
    },
  };
}

const cuedLater = (later: number, on: { boss: string; cue: BossCue }) => ({
  ...on,
  cue: {
    ...on.cue,
    attacks: on.cue.attacks.map((one) => ({
      ...one,
      lands: one.lands + later,
    })),
  },
});

const later = (at: number | undefined, by: number) =>
  at === undefined ? undefined : at + by;

/**
 * The same fight filmed from `early` seconds before its own start, for a Reel's
 * opening (opening.ts). What is done and seen in them has times below 0, down
 * to `-early`.
 */
export const openedEarly = (early: number, fight: Fight): Fight => ({
  ...fight,
  on: "boss" in fight.on ? cuedLater(early, fight.on) : fight.on,
  seconds: fight.seconds + early,
  blow: fight.blow + early,
  calls: fight.calls?.map((at) => at + early),
  bossBar: later(fight.bossBar, early),
  bossBarUntil: later(fight.bossBarUntil, early),
  path: fight.path.map(([at, ...look]) => [at + early, ...look]),
  actors: fight.actors.map((actor) => ({
    ...actor,
    acts: actor.acts.map((act) => ({ ...act, at: act.at + early })),
  })),
});

/** One fight filmed once for each camera: what it is called, and its path. */
export const seenFrom = (
  story: Omit<Fight, "path">,
  paths: Record<string, Look[]>,
): Record<string, Scene> =>
  Object.fromEntries(
    Object.entries(paths).map(([name, path]) => [
      name,
      scripted({ ...story, path }),
    ]),
  );
