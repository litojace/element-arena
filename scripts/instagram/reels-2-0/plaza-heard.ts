/**
 * What a filmed Orb Ball shot would tell the game's own ears
 * (game-audio/pitch-audio.ts), frame by frame, for
 * scripts/game-sfx/pitch.spec.ts to play again (README.md here).
 */
import { FPS } from "./plan";
import type { BallMoment } from "./plaza-ball";
import type { Place } from "./plaza-scene";

export type Told = {
  /** When (ms from the film's first frame), and what was called. */
  t: number;
  fn: "observe" | "goal";
  args: unknown[];
  ear: { x: number; y: number; me: number | null };
  bots: number[];
};

/**
 * Each frame's ball, told as the game tells it: heard from the middle of the
 * picture, by whoever has the ball, so that it is as loud as your own.
 */
export function toldOf(seen: { ball: BallMoment; over: Place }[]): Told[] {
  return seen.flatMap(({ ball, over: [x, y] }, f) => {
    const common = {
      t: (f * 1000) / FPS,
      ear: { x, y, me: ball.last },
      bots: [],
    };
    const told: Told[] = [{ ...common, fn: "observe", args: [ball, 1 / FPS] }];
    const before = f ? seen[f - 1].ball : ball;
    if (ball.lock > 0 && before.lock <= 0)
      told.push({ ...common, fn: "goal", args: [{ x: ball.x, y: ball.y }] });
    return told;
  });
}
