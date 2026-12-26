/**
 * How long a filmed fight goes quiet, and how long one fighter only stands
 * there (README.md here), for play.ts and cast.ts: heroes who stand and look
 * seem dead on film.
 */
import {
  unpackSnapshot,
  type WireSnapshot,
} from "../../../packages/shared/src/index";
import { FPS } from "./plan";

/** The longest a kept fight about one champion may be without a cast or a
 * blow, and any one of them may stand without one or a step (s). */
export const LULL = { all: 0.8, one: 1.6 };
/** World units a fighter moves in a tick when it walks or is thrown. */
const MOVES = 1;

type Event = {
  kind: string;
  owner?: string;
  target?: string;
  abilityId?: string;
};
/** Whose moment an event is; a burn's small ticks are nobody's. */
const doer = ({ kind, owner, target, abilityId }: Event) =>
  kind === "cast" ? owner : kind === "hit" && abilityId ? target : undefined;

export type Lulls = { all: number; one: number };

/** From `from` (s into the film) to the last snapshot, in seconds. */
export function lulls(
  snaps: WireSnapshot[],
  warm: number,
  from: number,
): Lulls {
  const start = warm + Math.round(from * FPS);
  const last = new Map<string, number>(),
    was = new Map<string, { x: number; y: number }>(),
    longest = { all: 0, one: 0 };
  let seen = -1,
    any = start;
  const stirs = (id: string, tick: number) => {
    longest.one = Math.max(longest.one, tick - (last.get(id) ?? start));
    last.set(id, tick);
  };
  snaps.forEach((wire, tick) => {
    const { events, players } = unpackSnapshot(wire);
    const does = events.filter((e) => e.id > seen).map((e) => doer(e as Event));
    seen = Math.max(seen, ...events.map((e) => e.id));
    const active = new Set(does.filter((id) => id !== undefined));
    for (const { id, x, y } of players) {
      const { x: wasX, y: wasY } = was.get(id) ?? { x, y };
      was.set(id, { x, y });
      if (tick <= start) continue;
      if (active.has(id) || Math.hypot(x - wasX, y - wasY) > MOVES)
        stirs(id, tick);
    }
    if (tick <= start || !active.size) return;
    longest.all = Math.max(longest.all, tick - any);
    any = tick;
  });
  const end = snaps.length - 1;
  longest.all = Math.max(longest.all, end - any);
  for (const { id } of unpackSnapshot(snaps[end]).players) stirs(id, end);
  return {
    all: +(longest.all / FPS).toFixed(2),
    one: +(longest.one / FPS).toFixed(2),
  };
}
