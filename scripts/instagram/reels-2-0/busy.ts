/**
 * Whether a filmed fight looks like people playing (README.md here, "A real
 * fight"), for play.ts, cast.ts and the tests: how much of the time each
 * fighter neither moves nor attacks nor casts, and how long the party goes
 * without a basic attack. Boss and Echoes are not asked.
 */
import {
  CHARACTERS,
  basicInterval,
  unpackSnapshot,
  type Fighter,
  type WireSnapshot,
} from "../../../packages/shared/src/index";
import { FPS } from "./plan";

/** The most of the film one may idle, and the longest between two basics of
 * the party (s). */
export const BUSY = { idle: 0.1, basics: 1 };
/** World units a fighter moves in a tick when it walks. */
const MOVES = 1;

export type Busy = {
  /** By fighter: the share of the film it idles, and its longest rest (s). */
  idle: Map<string, { share: number; longest: number }>;
  /** The longest the party goes without a basic attack (s). */
  basics: number;
};

/** One who fires at its full rate attacks till its next one is due. */
const lasts = ({ character }: Fighter) =>
  Math.ceil(basicInterval(CHARACTERS[character]) * FPS) + 1;

export function busy(
  snaps: WireSnapshot[],
  warm: number,
  who: (id: string) => boolean,
): Busy {
  const rests = new Map<string, { idle: number; now: number; most: number }>(),
    was = new Map<string, Fighter>(),
    attacks = new Map<string, number>();
  let seen = -1,
    basic = warm,
    basics = 0;
  snaps.forEach((wire, tick) => {
    const { events, players } = unpackSnapshot(wire);
    const casts = events.filter((e) => e.id > seen && e.kind === "cast");
    seen = Math.max(seen, ...events.map((e) => e.id));
    for (const p of players.filter(({ id }) => who(id))) {
      const own = casts.filter((e) => e.owner === p.id);
      const { basic: blow } = CHARACTERS[p.character];
      if (own.length) attacks.set(p.id, tick + lasts(p));
      const { x, y } = was.get(p.id) ?? p;
      was.set(p.id, p);
      if (tick < warm) continue;
      if (own.some((e) => e.abilityId === blow.id)) {
        basics = Math.max(basics, tick - basic);
        basic = tick;
      }
      const rest = rests.get(p.id) ?? { idle: 0, now: 0, most: 0 };
      const does =
        !!p.charge ||
        tick < (attacks.get(p.id) ?? 0) ||
        Math.hypot(p.x - x, p.y - y) > MOVES;
      rest.now = does ? 0 : rest.now + 1;
      rest.idle += does ? 0 : 1;
      rest.most = Math.max(rest.most, rest.now);
      rests.set(p.id, rest);
    }
  });
  const shown = snaps.length - warm;
  return {
    idle: new Map(
      [...rests].map(([id, { idle, most }]) => [
        id,
        {
          share: +(idle / shown).toFixed(3),
          longest: +(most / FPS).toFixed(2),
        },
      ]),
    ),
    basics: +(Math.max(basics, snaps.length - 1 - basic) / FPS).toFixed(2),
  };
}

/** Whether everybody is at it, all the time. */
export const atIt = ({ idle, basics }: Busy) =>
  basics <= BUSY.basics &&
  [...idle.values()].every(({ share }) => share < BUSY.idle);
