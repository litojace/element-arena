/**
 * The hits that push a fighter, from a fight's snapshots (README.md here): the
 * game server moves it the whole way in one tick. How the client draws that is
 * measured by drawn.spec.ts.
 */
import type { ArenaEvent, Fighter } from "../../../packages/shared/src/index";

/** World units one tick must cross to count: more than anybody walks in it. */
const THROWN = 18;

type Tick = {
  players: Pick<Fighter, "id" | "x" | "y">[];
  events: Pick<ArenaEvent, "id" | "kind" | "target" | "abilityId">[];
};

export type Throw = {
  /** The snapshot in which it stands at the far end. */
  at: number;
  who: string;
  /** World units from where it stood a tick before. */
  units: number;
  /** The abilities that hit it in that tick. */
  by: string[];
};

/**
 * Every throw of a fight. A dash or a blink moves as far with no hit in the
 * tick, so it is none. (One that dashes just as it is hit counts: look at it.)
 */
export function throwsOf(ticks: Tick[], least = THROWN): Throw[] {
  const found: Throw[] = [];
  let last = -1;
  let stood = new Map<string, { x: number; y: number }>();
  ticks.forEach(({ players, events }, at) => {
    // A snapshot repeats the last moments' events: count each once.
    const hits = events.filter((e) => e.id > last && e.kind === "hit");
    last = Math.max(last, ...events.map((e) => e.id));
    for (const { id: who, x, y } of players) {
      const from = stood.get(who);
      const units = from ? Math.hypot(x - from.x, y - from.y) : 0;
      const by = hits.flatMap((e) =>
        e.target === who ? [e.abilityId ?? "?"] : [],
      );
      if (units > least && by.length) found.push({ at, who, units, by });
    }
    stood = new Map(players.map(({ id, x, y }) => [id, { x, y }]));
  });
  return found;
}
