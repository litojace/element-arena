/**
 * The picture of a real Orb Ball match (orb-match-scenes.ts), as on TV: near,
 * after the ball and a little ahead of it, wider while the ball goes far.
 * The match is known beforehand, so the picture is on its way before the
 * ball is, and never has to catch up.
 */
import { PAGE, PART, REEL } from "./plan";
import type { Place } from "./plaza-scene";

/** From `at` on (s): as near as `most` and as far as `least` (zoom times), and
 * the picture's top edge `top` (in the Plaza); or on one place across. */
export type MatchMove = {
  at: number;
  least?: number;
  most?: number;
  top?: number;
  x?: number;
};
const FPS = 30;
/** It looks from this long before now to this long after (s). */
const SEES = { back: 0.15, ahead: 0.75 };
/** Room each side of the ball's way (px). */
const ROOM = 105;
/** Moves are blurred over about this long either way (s). */
const SOFT = { x: 0.36, zoom: 0.5 };
/** Whoever is this near the ball, now or in a moment, is whole in the picture
 * too, with this much room beside them (px). */
const NEAR = 165;
const BODY = 62;
/** No further past either goal than its net, and past the left one so far
 * that the score (words.ts) stands beside its goal line, not on it. */
const ENDS = [1878, 2640];
/** The pitch's upper touchline is just inside the picture. */
const TOP = 596;

export class MatchCamera {
  constructor(
    /** Where the ball is, 30 a second from the film's first frame. */
    private ball: Place[],
    private moves: MatchMove[],
    /** Where the four are, as often. */
    private bots: Place[][] = [],
  ) {}
  /** What the page shows across at zoom 1 (Plaza px): PART of it. */
  static shown = (viewW: number) => (viewW * PART.width) / PAGE.width;

  private want(t: number, shown: number) {
    const move = this.moves.filter((m) => m.at <= t).at(-1) ?? {},
      { least = 0.84, most = 1.06, top = TOP, x } = move as MatchMove,
      at = (s: number) =>
        this.ball[
          Math.max(0, Math.min(this.ball.length - 1, Math.round(s * FPS)))
        ][0];
    let lo = Infinity,
      hi = -Infinity;
    for (let s = t - SEES.back; s <= t + SEES.ahead; s += 1 / FPS) {
      lo = Math.min(lo, at(s));
      hi = Math.max(hi, at(s));
    }
    lo -= ROOM;
    hi += ROOM;
    for (const s of [t, t + SEES.ahead]) {
      const f = Math.max(0, Math.round(s * FPS)),
        ball = this.ball[Math.min(this.ball.length - 1, f)];
      for (const bot of this.bots[Math.min(this.bots.length - 1, f)] ?? [])
        if (Math.hypot(bot[0] - ball[0], bot[1] - ball[1]) < NEAR) {
          lo = Math.min(lo, bot[0] - BODY);
          hi = Math.max(hi, bot[0] + BODY);
        }
    }
    const zoom = Math.max(least, Math.min(most, shown / (hi - lo)));
    return { x: x ?? (lo + hi) / 2, zoom, top };
  }
  private blurred(t: number, shown: number, key: "x" | "zoom" | "top") {
    const soft = key === "x" ? SOFT.x : SOFT.zoom;
    let sum = 0,
      all = 0;
    for (let k = -45; k <= 45; k++) {
      const w = Math.exp(-((k / FPS / soft) ** 2) / 2);
      sum += w * this.want(t + k / FPS, shown)[key];
      all += w;
    }
    return sum / all;
  }
  look(t: number, viewW: number) {
    const shown = MatchCamera.shown(viewW),
      zoom = this.blurred(t, shown, "zoom"),
      half = shown / zoom / 2,
      x = Math.max(
        ENDS[0] + half,
        Math.min(ENDS[1] - half, this.blurred(t, shown, "x")),
      ),
      y = this.blurred(t, shown, "top") + (half * REEL.height) / REEL.width;
    return { over: [x, y] as Place, zoom };
  }
}
