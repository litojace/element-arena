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
