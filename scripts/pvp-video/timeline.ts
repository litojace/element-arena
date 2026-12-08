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
 * The seat a phone recording plays as by default: the match's winner (in a
 * 2v2 the team-mate the game names for the win), or for a part of a match
 * (ROUNDS) or a free-for-all round, whoever took the last round, so the
 * game's own cards show VICTORY or the round taken.
 */
export function winnerSeat(dump: { snaps: Snap[]; round?: Snap }): number {
  const last = dump.snaps[dump.snaps.length - 1];
  const id = last.winner ?? last.roundWinner;
  const seat = SEATS.indexOf(id);
  return seat >= 0 ? seat : (dump.round?.winner ?? 0);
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
