/**
 * Lullaby's rings, spaced so that each can be jumped. The rings of one song
 * leave the jump's cooldown apart, but another song (the awake pad's, the
 * thrash's) starts elsewhere or in between, and its ring could reach a raider
 * before their jump was back: 22% of the rings in the Spire did, half of all
 * that hit (29 Dec 2026). A ring that hasn't left yet waits instead.
 */
type Point = { x: number; y: number };

export interface SongRing extends Point {
  /** When it leaves its middle (s, the room's clock). */
  startedAt: number;
  /** 0 until it has left. */
  radius: number;
}

/** Enough moves for four raiders and three songs; past it, it leaves as it is. */
const MOST_MOVES = 40;

/**
 * When `ring` may leave so that it reaches nobody within `gap` s of another
 * ring: `passes` holds, for each listener, when the others reach them.
 */
export function clearStart(
  ring: SongRing,
  listeners: readonly Point[],
  passes: readonly (readonly number[])[],
  speed: number,
  gap: number,
): number {
  let start = ring.startedAt;
  for (let moves = 0; moves < MOST_MOVES; moves++) {
    let later = start;
    listeners.forEach((p, i) => {
      const travel = Math.hypot(p.x - ring.x, p.y - ring.y) / speed;
      for (const pass of passes[i])
        if (Math.abs(start + travel - pass) < gap - 1e-6)
          later = Math.max(later, pass + gap - travel);
    });
    if (later === start) return start;
    start = later;
  }
  return start;
}

/**
 * Moves the rings that haven't left yet (in the order they leave).
 * `heard` holds, for each listener, when a ring last reached them.
 */
export function spaceRings(
  rings: readonly SongRing[],
  now: number,
  listeners: readonly Point[],
  heard: readonly number[],
  speed: number,
  gap: number,
) {
  const passes = heard.map((at) => [at]);
  const pass = (ring: SongRing) =>
    listeners.forEach((p, i) => {
      const at =
        ring.startedAt + Math.hypot(p.x - ring.x, p.y - ring.y) / speed;
      // (One already past them is in `heard`.)
      if (at >= now) passes[i].push(at);
    });
  for (const ring of rings) if (ring.radius > 0) pass(ring);
  const waiting = rings
    .filter((ring) => ring.radius === 0)
    .sort((a, b) => a.startedAt - b.startedAt);
  for (const ring of waiting) {
    ring.startedAt = clearStart(ring, listeners, passes, speed, gap);
    pass(ring);
  }
}

/** What one fight remembers of its rings, to space the next ones. */
export class RingSpacer {
  /** When a ring last reached each raider, by id. */
  private readonly heardAt = new Map<string, number>();

  constructor(
    private readonly speed: number,
    private readonly gap: number,
  ) {}

  /** A ring reached this raider, jumped or not. */
  heard(id: string, now: number) {
    this.heardAt.set(id, now);
  }
  /** A new fight. */
  forget() {
    this.heardAt.clear();
  }
  /** The rings that haven't left yet leave everyone in `up` their jump. */
  space(
    rings: readonly SongRing[],
    now: number,
    up: readonly (Point & { id: string })[],
  ) {
    spaceRings(
      rings,
      now,
      up,
      up.map((p) => this.heardAt.get(p.id) ?? -Infinity),
      this.speed,
      this.gap,
    );
  }
}
