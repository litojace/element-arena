/**
 * A pitch bot waiting beside the pitch while a person plays in its place: it
 * watches the game (its back to you), stretches now and then, and hops at a
 * goal. Only how it is drawn: where it stands is the match's
 * (packages/shared/src/plaza-pitch.ts PITCH_BENCH).
 */

/** What its body does this frame, on top of standing there. */
export interface BenchMove {
  /** Off the ground (px), a lean (rad) and a squash (+ wider, − taller). */
  z: number;
  rot: number;
  sq: number;
}

const HOP = { seconds: 0.42, height: 22, times: 2 } as const;
const STRETCH = { every: 7, seconds: 1.8, tall: 0.07, lean: 0.1 } as const;

/** `time` and `goalAt` in seconds on one clock; `id` keeps two of them out
 * of step. `calm` (Reduce motion): no hops, half a stretch. */
export function benchMove(
  time: number,
  goalAt: number,
  id: number,
  calm: boolean,
): BenchMove {
  const since = time - goalAt - (id % 3) * 0.08;
  if (!calm && since >= 0 && since < HOP.seconds * HOP.times) {
    const k = (since % HOP.seconds) / HOP.seconds;
    return { z: 4 * HOP.height * k * (1 - k), rot: 0, sq: 0 };
  }
  // Up tall and over to one side, the other side the next time.
  const t = time + id * 2.6,
    into = t % STRETCH.every;
  if (into >= STRETCH.seconds) return { z: 0, rot: 0, sq: 0 };
  const up =
      Math.sin((Math.PI * into) / STRETCH.seconds) ** 2 * (calm ? 0.5 : 1),
    way = Math.floor(t / STRETCH.every) % 2 ? 1 : -1;
  return { z: 0, rot: way * STRETCH.lean * up, sq: -STRETCH.tall * up };
}
