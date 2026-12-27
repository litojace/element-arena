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

/** The most of the film one may idle, the longest between two basics of the
 * party, and the longest one may strike from the same spot (s). */
export const BUSY = { idle: 0.1, basics: 1, spot: 3.2 };
/** World units round where it stood that are still the same spot. */
const SPOT = 25;
/** World units a fighter moves in a tick when it walks. */
const MOVES = 1;

export type Busy = {
  /** By fighter: the share of the film it idles, and its longest rest (s). */
  idle: Map<string, { share: number; longest: number }>;
  /** By fighter: the longest it stays on one spot (s). */
  spot: Map<string, number>;
  /** The longest the party goes without a basic attack (s), its boss in
   * reach: not under water. */
  basics: number;
};

/** One who fires at its full rate attacks till its next one is due. */
const lasts = ({ character }: Fighter) =>
  Math.ceil(basicInterval(CHARACTERS[character]) * FPS) + 1;

/** The longest run of places, one a tick, within SPOT of its last one. */
export function onOneSpot(places: { x: number; y: number }[]): number {
  let from = 0,
    longest = 0;
  const near = (a: number, b: number) =>
    Math.hypot(places[a].x - places[b].x, places[a].y - places[b].y) <= SPOT;
  places.forEach((_, now) => {
    let back = now;
    while (back > from && near(back - 1, now)) back--;
    from = back;
    longest = Math.max(longest, now - from);
  });
  return +(longest / FPS).toFixed(2);
}

export function busy(
  snaps: WireSnapshot[],
  warm: number,
  who: (id: string) => boolean,
): Busy {
  const rests = new Map<string, { idle: number; now: number; most: number }>(),
    was = new Map<string, Fighter>(),
    attacks = new Map<string, number>(),
    places = new Map<string, { x: number; y: number }[]>();
  let seen = -1,
    basic = warm,
    basics = 0;
  // A raid that is won is over: they celebrate.
  const over = snaps.findIndex((wire) => unpackSnapshot(wire).raid?.result);
  const fought = over < 0 ? snaps : snaps.slice(0, over);
  fought.forEach((wire, tick) => {
    const { events, players, raid } = unpackSnapshot(wire);
    const casts = events.filter((e) => e.id > seen && e.kind === "cast");
    seen = Math.max(seen, ...events.map((e) => e.id));
    // Nobody fires at a boss that is under water.
    if (raid?.submerged && tick >= basic) {
      basics = Math.max(basics, tick - basic);
      basic = tick;
    }
    // Nor does anybody ask one who is down.
    for (const p of players.filter(({ id, hp }) => who(id) && hp > 0)) {
      const own = casts.filter((e) => e.owner === p.id);
      const { basic: blow } = CHARACTERS[p.character];
      if (own.length) attacks.set(p.id, tick + lasts(p));
      const { x, y } = was.get(p.id) ?? p;
      was.set(p.id, p);
      if (tick < warm) continue;
      places.set(p.id, [...(places.get(p.id) ?? []), { x: p.x, y: p.y }]);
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
  const shown = fought.length - warm;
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
    spot: new Map([...places].map(([id, at]) => [id, onOneSpot(at)])),
    basics: +(Math.max(basics, fought.length - 1 - basic) / FPS).toFixed(2),
  };
}

/** Whether everybody is at it, all the time. */
export const atIt = ({ idle, basics, spot }: Busy) =>
  basics <= BUSY.basics &&
  [...spot.values()].every((longest) => longest <= BUSY.spot) &&
  [...idle.values()].every(({ share }) => share < BUSY.idle);
