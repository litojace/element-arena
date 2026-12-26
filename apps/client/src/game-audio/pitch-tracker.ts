import { PLAZA_BALL, PLAZA_PITCH } from "../../../../packages/shared/src/plaza";

/**
 * What happens to the ball on the Plaza's pitch, read off it from one frame
 * to the next; plays nothing (pitch-audio.ts does).
 *
 * The browser runs the match a network trip ahead and plays the last moments
 * again with each news (plaza/plaza-ball-view.ts), so what happens is read
 * off the ball as it is, not off the steps: a step is played several times,
 * the ball turns only once. (A goal is the server's to say: `plaza-news`.)
 */

/** The ball at a frame, and who has it. */
export interface BallMoment {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds until it is back on the spot after a goal (0: in play). */
  lock: number;
  /** Who touched it last (a walker's id), and whether they keep goal. */
  last: number | null;
  keeper: boolean;
}
export interface PitchCue {
  what: "kick" | "save" | "post";
  /** Where, and who did it (null: the post's own). */
  at: { x: number; y: number };
  by: number | null;
  /** How fast the ball leaves a kick, or came at what stopped it (px/s). */
  speed: number;
}

export const PITCH_HEARD = {
  /** The ball turned or sped up by less than this is no kick (px/s): it
   * rolls, it is walked along at someone's feet, or news moved it a little. */
  kick: 150,
  /** A ball this fast (px/s) that a keeper stops is a save. */
  save: 260,
  /** A post answers a ball that comes at it this fast (px/s). */
  post: 120,
  /** One player's next kick is another one after this long (s): sooner, it
   * is the same one, played again by the news. */
  again: 0.3,
  /** The ball further on than this in a frame was put there (px). */
  put: 160,
} as const;

export class PitchTracker {
  private was: BallMoment | null = null;
  private clock = 0;
  /** When each player was last heard at the ball, and how fast it left. */
  private heard = new Map<number | "post", { at: number; speed: number }>();

  /** The ball `dt` seconds on; null: you are away from it. */
  observe(now: BallMoment | null, dt: number): PitchCue | null {
    this.clock += dt;
    const was = this.was;
    this.was = now;
    if (!was || !now || was.lock > 0 || now.lock > 0) return null;
    if (Math.hypot(now.x - was.x, now.y - was.y) > PITCH_HEARD.put) return null;
    const cue = whatTurned(was, now, dt);
    return cue && this.isNew(cue) ? cue : null;
  }
  reset() {
    this.was = null;
    this.heard.clear();
  }

  private isNew({ what, by, speed }: PitchCue) {
    const who = what === "post" ? "post" : by!,
      before = this.heard.get(who);
    if (before && this.clock - before.at < PITCH_HEARD.again) {
      // A dribbler's touch and then the shot are two; a shot told again not.
      if (what !== "kick" || speed < before.speed * 1.5) return false;
    }
    this.heard.set(who, { at: this.clock, speed });
    return true;
  }
}

function whatTurned(
  was: BallMoment,
  now: BallMoment,
  dt: number,
): PitchCue | null {
  // Left alone, it would only have slowed down.
  const slowed = Math.pow(PLAZA_BALL.keep, dt),
    vx = was.vx * slowed,
    vy = was.vy * slowed,
    came = Math.hypot(vx, vy),
    left = Math.hypot(now.vx, now.vy),
    turned = Math.hypot(now.vx - vx, now.vy - vy),
    at = { x: now.x, y: now.y };
  const side = turnedBack(vx, now.vx, vy, now.vy),
    end = turnedBack(vy, now.vy, vx, now.vx);
  if (side || end)
    return atPost(now) && came >= PITCH_HEARD.post
      ? { what: "post", at, by: null, speed: came }
      : null;
  if (now.last === null || turned < PITCH_HEARD.kick) return null;
  if (now.keeper && came >= PITCH_HEARD.save && left < came * 0.9)
    return { what: "save", at, by: now.last, speed: came };
  return { what: "kick", at, by: now.last, speed: left };
}

/** Did something straight (a post, a line) send one way of it back, and leave
 * the other as it was? (plazaBallRoll) */
function turnedBack(
  before: number,
  after: number,
  along: number,
  alongAfter: number,
) {
  return (
    before * after < 0 &&
    Math.abs(after + before * PLAZA_BALL.bounce) <
      12 + Math.abs(before) * 0.06 &&
    Math.abs(alongAfter - along) < 12 + Math.abs(along) * 0.06
  );
}

/** At a goal's post: within the ball's width of one on the goal line. */
function atPost({ x, y }: { x: number; y: number }) {
  const P = PLAZA_PITCH,
    r = PLAZA_BALL.radius + 6,
    near = (a: number, b: number) => Math.abs(a - b) <= r;
  return (near(x, P.x0) || near(x, P.x1)) && (near(y, P.gy0) || near(y, P.gy1));
}
