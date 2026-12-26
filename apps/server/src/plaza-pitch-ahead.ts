import { PLAZA } from "../../../packages/shared/src/plaza.js";
import type { Way } from "../../../packages/shared/src/plaza-ball.js";
import {
  PITCH_HOLD,
  stepPitch,
  type PitchMatch,
  type PitchPerson,
} from "../../../packages/shared/src/plaza-pitch.js";

/**
 * The next moment of an Orb Ball match, for browsers that know another way
 * for its bots to think (app 1.2's first builds). Left to it they guessed
 * each bot wrong between any two messages, and drew it to and fro more than
 * before the bots were calmed (scripts/perf/plaza-bot-jerks.ts). So the
 * server looks that moment ahead for them: they walk each bot straight on
 * the way it will really have gone, and think only when a bot shoots.
 */

/** As far as such a browser runs the match on by itself (ms), a trip there
 * and back and until the next message: on most links, and on a slow one. */
const AHEAD = { way: 200, shot: 350 } as const;

export interface PitchAhead {
  /** The stick, held, that takes each bot (in the match's order) there. */
  sticks: Way[];
  /** Until one of them shoots (ms); PITCH_HOLD: none does. */
  shot: number;
}

export function pitchAhead(
  match: PitchMatch,
  people: readonly PitchPerson[],
): PitchAhead {
  const m: PitchMatch = {
      ...match,
      ball: { ...match.ball },
      shy: match.shy && { ...match.shy },
      bots: match.bots.map((b) => ({ ...b, body: { ...b.body } })),
    },
    // Their shots are theirs to take, once, in the match itself.
    still = people.map((p) => ({ ...p, kicks: () => [] }));
  let shot: number = PITCH_HOLD,
    sticks: Way[] = [];
  while (m.t < match.t + AHEAD.shot) {
    const { t, shots } = m;
    stepPitch(m, still);
    if (shot === PITCH_HOLD && m.shots !== shots) shot = t - match.t;
    if (t < match.t + AHEAD.way) sticks = ways(match, m);
  }
  return { shot, sticks };
}
/** The stick, held, that takes each bot from where it was to where it is. */
const ways = (was: PitchMatch, is: PitchMatch) =>
  is.bots.map(({ body }, i) => {
    const from = was.bots[i].body,
      far = (PLAZA.speed * (is.t - was.t)) / 1000,
      x = (body.x - from.x) / far,
      y = (body.y - from.y) / far,
      over = Math.max(1, Math.hypot(x, y));
    return { x: x / over, y: y / over };
  });
