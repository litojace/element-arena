/**
 * The picture of a real Orb Ball match (orb-match-scenes.ts): the whole pitch
 * and its board nearly all the time, a little nearer for a save, a wrestle or
 * the goal. The match is known beforehand, so the picture is on its way
 * before the ball is, and never has to catch up.
 */
import type { Place } from "./plaza-scene";

/** From `at` on (s) the picture is this near, and leans this far after the
 * ball (0: it stays on the middle of the pitch; 1: on the ball), or stays on
 * one place. */
export type MatchMove = {
  at: number;
  zoom: number;
  lean?: number;
  on?: Place;
};
const MIDDLE = 2280;
/** Moves are blurred over about this long either way (s). */
const SOFT = 0.42;
const FPS = 30;

export class MatchCamera {
  constructor(
    /** Where the ball is, 30 a second from the film's first frame. */
    private ball: Place[],
    private moves: MatchMove[],
    /** How high in the Plaza the picture's middle is. */
    private y: number,
  ) {}
  private want(t: number) {
    const move = this.moves.filter((m) => m.at <= t).at(-1) ?? this.moves[0],
      { zoom, lean = 0.3, on } = move,
      frame = Math.round(t * FPS),
      ball = this.ball[Math.max(0, Math.min(this.ball.length - 1, frame))];
    return on
      ? { x: on[0], y: on[1], zoom }
      : { x: MIDDLE + (ball[0] - MIDDLE) * lean, y: this.y, zoom };
  }
  look(t: number) {
    let x = 0,
      y = 0,
      zoom = 0,
      all = 0;
    for (let k = -45; k <= 45; k++) {
      const w = Math.exp(-((k / FPS / SOFT) ** 2) / 2),
        want = this.want(t + k / FPS);
      x += w * want.x;
      y += w * want.y;
      zoom += w * want.zoom;
      all += w;
    }
    return { over: [x / all, y / all] as Place, zoom: zoom / all };
  }
}
