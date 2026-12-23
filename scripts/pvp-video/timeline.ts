/**
 * The snapshots a recording plays, one per server tick, from a dump
 * (dump.ts): shared by record.spec.ts (the picture) and audio.spec.ts (the
 * sound), so the two line up frame for frame.
 *
 * - intro: seconds of the match's briefing (the versus card) before the
 *   first countdown, which the dump starts after.
 * - beat: seconds a knockout shows before the round's card covers the
 *   court (the game puts it up at once, over the blow): the first moments
 *   of the break, or of the match's end, are shown as play.
 * - hold: seconds after the last snapshot (the server stops on the last
 *   blow). A free-for-all round is held as play, with nothing in flight and
 *   no tether to the fighter who fell (as "finished", the client would open
 *   its results); a whole duel as finished, to show its result.
 */
type Snap = Record<string, any>;

/** The seats in a dump, in order (match.ts). */
const SEATS = ["me", "p2", "p3", "p4"];

/**
 * Swaps two player ids everywhere in a snapshot (keys and values alike), so
 * the client ("me") plays as another seat.
 */
export function swapIds(value: unknown, a: string, b: string): unknown {
  if (value === a) return b;
  if (value === b) return a;
  if (Array.isArray(value)) return value.map((v) => swapIds(v, a, b));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k === a ? b : k === b ? a : k,
        swapIds(v, a, b),
      ]),
    );
  return value;
}

/** A snapshot as the player in seat `seat` (0-3) sees it: that seat is "me". */
export function asSeat<T>(snap: T, seat: number): T {
  return seat ? (swapIds(snap, "me", SEATS[seat]) as T) : snap;
}

/**
 * A seat's highlights over the dump, from the game's own match stats:
 * damage dealt, knockouts, ultimates, combos and healing.
 */
export function highlights(stats: Snap = {}): number {
  return (
    (stats.dealt ?? 0) / 50 +
    4 * (stats.kos ?? 0) +
    3 * (stats.ults ?? 0) +
    (stats.combos ?? 0) +
    (stats.healed ?? 0) / 100
  );
}

/**
 * The seat a recording follows by default (owner, 8 Dec): on the winning
 * side, the fighter with the most highlights (in a duel or a free-for-all,
 * the winner; in a 2v2, the better of the two, and when it is knocked out
 * the game itself follows its living team-mate). For a part of a match
 * (dump.ts ROUNDS) the side with the most rounds so far, the last round's
 * on a tie; for a free-for-all round from cast.ts, its winner.
 */
export function followSeat(dump: { snaps: Snap[]; round?: Snap }): number {
  const last = dump.snaps[dump.snaps.length - 1];
  const sides: number[] = last.teamScores ?? [];
  const best = Math.max(...sides);
  const side =
    last.winnerTeam ??
    (sides.filter((n) => n === best).length === 1
      ? sides.indexOf(best)
      : last.roundWinnerTeam);
  const team = last.players
    .map((p: Snap, seat: number) => ({ p, seat }))
    .filter(
      ({ p }: Snap) => side !== undefined && side !== null && p.team === side,
    );
  if (!team.length) return dump.round?.winner ?? 0;
  team.sort(
    (a: Snap, b: Snap) => highlights(b.p.stats) - highlights(a.p.stats),
  );
  return SEATS.indexOf(team[0].p.id);
}

export function promoTimeline(
  dump: { snaps: Snap[]; tick: number; match?: unknown },
  {
    intro = 0,
    beat = 0,
    hold = 1.5,
  }: { intro?: number; beat?: number; hold?: number },
): Snap[] {
  const { tick } = dump;
  const out: Snap[] = [];
  const first = dump.snaps[0];
  for (let k = Math.round(intro * tick); k >= 1; k--)
    out.push({
      ...first,
      phase: "briefing",
      time: first.time - k / tick,
      events: [],
    });
  out.push(...dump.snaps);
  const last = dump.snaps[dump.snaps.length - 1];
  if (last.phase === "finished")
    for (let k = 1; k <= Math.round(hold * tick); k++) {
      const time = last.time + k / tick;
      out.push(
        dump.match
          ? { ...last, time }
          : {
              ...last,
              phase: "playing",
              time,
              projectiles: [],
              zones: last.zones.filter((z: Snap) => z.until > time),
              players: last.players.map(({ tether, ...p }: Snap) => p),
            },
      );
    }
  // The beat: a round's first moments after its last blow, shown as play.
  const n = Math.round(beat * tick);
  const phases = out.map((s) => s.phase);
  let left = 0;
  for (let i = 0; i < out.length; i++) {
    if (
      phases[i - 1] === "playing" &&
      (phases[i] === "intermission" || phases[i] === "finished")
    )
      left = n;
    if (left > 0 && phases[i] !== "playing") {
      out[i] = { ...out[i], phase: "playing", beat: true };
      left--;
    } else left = 0;
  }
  return out;
}

/**
 * Whom a spectator recording's camera follows, frame by frame (owner, 8 Dec:
 * a camera on one fighter missed the others' fights, and the filmed fighter
 * always won). Each frame looks `lead` seconds ahead and scores every
 * fighter still standing by the damage it deals and takes there, so the
 * camera is on a fight as it starts. It moves to another fighter only once
 * it has held the current one `hold` seconds and the other's fight is
 * clearly bigger, or at once when the current one falls. Between rounds it
 * stays where it was.
 */
export function watchPlan(
  frames: Snap[],
  tick: number,
  { lead = 2, hold = 2.5 }: { lead?: number; hold?: number } = {},
): (string | null)[] {
  const seen = new Set<number>();
  // Each hit once, on the frame it first shows.
  const action = frames.map((s) => {
    const by: Record<string, number> = {};
    for (const e of s.events ?? []) {
      if (e.kind !== "hit" || seen.has(e.id)) continue;
      seen.add(e.id);
      // A knockout weighs as a big exchange, so the camera is there for it.
      const v = (Number(e.value) || 0) + (e.ko ? 80 : 0);
      if (e.source) by[e.source] = (by[e.source] ?? 0) + v;
      if (e.target) by[e.target] = (by[e.target] ?? 0) + v;
    }
    return by;
  });
  const ahead = Math.round(lead * tick);
  const window = (f: number, id: string) => {
    let sum = 0;
    for (let k = f; k < Math.min(frames.length, f + ahead); k++)
      sum += action[k][id] ?? 0;
    return sum;
  };
  const plan: (string | null)[] = [];
  let current: string | null = null;
  let since = 0;
  for (let f = 0; f < frames.length; f++) {
    const s = frames[f];
    const standing = (s.players ?? []).filter(
      (p: Snap) => p.hp > 0 && !p.out && p.x > -1000,
    );
    if (s.phase === "playing" && !s.beat && standing.length) {
      const scored = standing
        .map((p: Snap) => ({ id: p.id as string, score: window(f, p.id) }))
        .sort((a: Snap, b: Snap) => b.score - a.score);
      const mine = scored.find((x: Snap) => x.id === current);
      if (!mine) {
        current = scored[0].id;
        since = f;
      } else if (
        f - since >= hold * tick &&
        scored[0].id !== current &&
        scored[0].score > mine.score * 1.5 + 10
      ) {
        current = scored[0].id;
        since = f;
      }
    }
    plan.push(current);
  }
  return plan;
}
