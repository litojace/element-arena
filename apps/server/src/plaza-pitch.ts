import {
  PLAZA_PITCH,
  PLAZA_STEP_MS,
  inPitch,
  plazaBody,
  type PlazaPitchState,
  type PlazaProfile,
} from "../../../packages/shared/src/plaza.js";
import {
  PLAZA_KICK,
  type BallRules,
  type PitchSide,
  type Way,
} from "../../../packages/shared/src/plaza-ball.js";
import {
  PITCH_BOT,
  PITCH_JOB,
  PITCH_NEAR,
  WalkLog,
  drawShots,
  pitchMatch,
  stepPitch,
  type PitchBot,
  type PitchKick,
  type PitchMatch,
  type PitchPerson,
} from "../../../packages/shared/src/plaza-pitch.js";
import { PITCH_BOTS } from "../../../packages/shared/src/plaza-cast.js";
import { pitchAhead, type PitchAhead } from "./plaza-pitch-ahead.js";

/**
 * Orb Ball in one Plaza copy: the match that counts, its four bots, two a
 * side for good, and how many each visitor has scored. People are on neither
 * side (owner, 25 Dec 2026: "đội đá banh bot 4 người trở lại cho cân, người
 * chơi đi vào tham gia thì chỉ là trung lập thôi đá vô khung thành nào cũng
 * được"): stepping on the pitch is all it takes to play. Pure state: plaza.ts
 * steps it with the paths it walked its visitors along.
 */

/** What the match keeps about a visitor (Visitor.pitch in plaza.ts). */
export interface PitchVisitor {
  /** The ball rules their browser runs, and whether it knows how these bots
   * move (PLAZA_BALL_RULES). */
  rules: BallRules;
  knowsBots: boolean;
  /** The path their inputs walked them along. */
  log: WalkLog;
  /** Shots asked for and not yet taken, and the newest input taken. */
  kicks: (PitchKick & { n: number })[];
  kickedN: number;
  /** When they may shoot again (ms on the step clock). */
  kickFrom: number;
  /** Goals they have scored this visit, at either end. */
  goals: number;
}
/** `said`: what their browser says it knows (plaza-join's `ball`). */
export const pitchVisitor = (said?: unknown): PitchVisitor => ({
  rules: knows(said, 2) ? 2 : 1,
  knowsBots: knows(said, 3),
  log: new WalkLog(),
  kicks: [],
  kickedN: 0,
  kickFrom: -Infinity,
  goals: 0,
});
const knows = (said: unknown, rules: number) =>
  typeof said === "number" && said >= rules;

/** A visitor as the match sees them. */
export interface PitchPlayer {
  key: string;
  id: number;
  pitch: PitchVisitor;
}
export interface GameBot extends PitchBot {
  key: string;
  profile: PlazaProfile;
}

const pitchBot = (
  { name, character, number, side, keeper }: (typeof PITCH_BOTS)[number],
  key: string,
  id: number,
): GameBot => {
  const { x0, x1, y0, y1 } = PLAZA_PITCH,
    inward = side === 0 ? 1 : -1;
  return {
    key,
    id,
    side,
    keeper,
    body: plazaBody(
      (side === 0 ? x0 : x1) + inward * (keeper ? PITCH_BOT.line : 190),
      (y0 + y1) / 2,
    ),
    stick: { x: 0, y: 0 },
    aim: { x: inward, y: 0 },
    rest: 0,
    job: keeper ? PITCH_JOB.guards : PITCH_JOB.goes,
    kept: 0,
    profile: {
      id,
      name,
      title: null,
      titleColor: null,
      level: null,
      character,
      skin: null,
      bot: true,
      kit: { side, number },
    },
  };
};

export class PitchGame {
  readonly match: Omit<PitchMatch, "bots"> & { bots: GameBot[] };
  /** Blue's goals and red's: a person's count for the side whose goal they
   * didn't score in. */
  readonly score: [number, number] = [0, 0];

  /** `random` (0 to 1) makes every match another one (drawShots): the step
   * itself has no dice, or the browsers couldn't run it too. */
  constructor(
    copy: number,
    now: number,
    nextId: () => number,
    private random: () => number,
  ) {
    this.match = {
      ...pitchMatch(now),
      bots: PITCH_BOTS.map((b, i) => pitchBot(b, `bot:${copy}:${i}`, nextId())),
    };
    this.match.shots = drawShots(random);
  }

  /** Who scored, by walker id. */
  private keyOf(id: number | null, players: readonly PitchPlayer[]) {
    return (
      players.find((p) => p.id === id)?.key ??
      this.match.bots.find((b) => b.id === id)?.key
    );
  }

  /**
   * Step the match up to `now` (ms), in whole steps on its own clock, with
   * the players' paths up to then. Returns the goals scored: the side, and
   * the key of who touched the ball last.
   */
  step(now: number, players: readonly PitchPlayer[]) {
    const m = this.match,
      goals: { side: PitchSide; scorer: string | undefined }[] = [];
    // A gap the Plaza dropped (an empty copy woken up): on from now.
    if (now - m.t > 1000 || now < m.t - 1000) m.t = now - PLAZA_STEP_MS;
    const people = this.near(now, players);
    while (m.t + PLAZA_STEP_MS <= now + 1e-6) {
      const goal = stepPitch(m, people);
      if (!goal) continue;
      this.score[goal.side]++;
      m.shots = drawShots(this.random);
      const person = players.find((p) => p.id === goal.scorer);
      if (person) person.pitch.goals++;
      goals.push({ side: goal.side, scorer: this.keyOf(goal.scorer, players) });
    }
    for (const p of players) {
      // What is left of the last step is still to be read next time.
      p.pitch.log.trim(m.t);
      this.taken(p.pitch, m.t);
    }
    return goals;
  }

  private person(p: PitchPlayer): PitchPerson {
    const { rules, log } = p.pitch;
    return {
      id: p.id,
      rules,
      at: (t) => log.at(t)!,
      // A shot whose moment has passed (a late packet) goes off now.
      kicks: (_from, to) => {
        const due = p.pitch.kicks.filter((k) => k.t < to);
        if (due.length) this.taken(p.pitch, to);
        return due;
      },
    };
  }
  private taken(v: PitchVisitor, to: number) {
    for (const k of v.kicks) if (k.t < to) v.kickedN = Math.max(v.kickedN, k.n);
    v.kicks = v.kicks.filter((k) => k.t >= to);
  }

  /** Where the bots go next, for the browsers that can't tell themselves
   * (looked up once a moment, whoever asks). */
  private ahead(players: readonly PitchPlayer[]) {
    const { t } = this.match;
    if (this.looked?.t !== t)
      this.looked = {
        t,
        ...pitchAhead(this.match, this.near(t, players)),
      };
    return this.looked;
  }
  private looked: ({ t: number } & PitchAhead) | undefined;

  /** Whoever is at the pitch at `t`, as the match asks for them. */
  private near(t: number, players: readonly PitchPlayer[]) {
    return players
      .filter((p) => {
        const b = p.pitch.log.at(t);
        return b && inPitch(b.x, b.y, PITCH_NEAR + 60);
      })
      .map((p) => this.person(p));
  }

  /** The match as one browser needs it to run it on (`mine`: the moment of
   * their own body in the snapshot, on the step clock). */
  view(key: string, mine: number, players: readonly PitchPlayer[]) {
    const m = this.match,
      me = players.find((p) => p.key === key)?.pitch,
      ahead = me && !me.knowsBots ? this.ahead(players) : undefined,
      r = (n: number, k = 100) => Math.round(n * k) / k;
    const pitch: PlazaPitchState = {
      at: r(m.t - mine),
      side: null,
      goals: me?.goals ?? 0,
      bots: m.bots.map((b, i) => [
        b.id,
        b.side,
        0,
        r(b.body.x),
        r(b.body.y),
        r((ahead?.sticks[i] ?? b.stick).x, 1000),
        r((ahead?.sticks[i] ?? b.stick).y, 1000),
        r(b.rest),
        b.keeper ? 1 : 0,
        b.job,
        r(b.kept),
      ]),
      players: players
        .filter((p) => {
          const b = p.key !== key && p.pitch.log.at(m.t);
          return b && inPitch(b.x, b.y, PITCH_NEAR);
        })
        .map((p) => [p.id, -1, p.pitch.rules, p.pitch.goals]),
      last: m.last ?? 0,
      ...(m.shy ? { shy: [m.shy.id, r(m.shy.left)] as [number, number] } : {}),
      think: r(ahead ? ahead.shot : m.think),
      shots: m.shots,
    };
    return pitch;
  }
  /** The ball as sent: whole pixels for an older browser. */
  ball(
    exact: boolean,
  ): [number, number, number, number, number, number, number] {
    const b = this.match.ball,
      k = exact ? 100 : 1,
      r = (n: number) => Math.round(n * k) / k;
    return [
      r(b.x),
      r(b.y),
      r(b.z),
      r(b.vx),
      r(b.vy),
      r(b.vz),
      Math.round(b.lock * 100) / 100,
    ];
  }
}

/**
 * A shot the browser took, at `t` on the step clock: kept for the match to
 * play at that moment (PitchGame.step). A step played again for a late input
 * (PlazaWorld.rewind) asks for the same shot (`n`) again: once is enough.
 */
export function askKick(v: PitchVisitor, t: number, n: number, aim: Way) {
  if (v.rules < 2) return false;
  if (n <= v.kickedN || v.kicks.some((k) => k.n === n)) return false;
  if (t < v.kickFrom - PLAZA_KICK.everySlack * 1000) return false;
  const len = Math.hypot(aim.x, aim.y);
  if (len < 0.05) return false;
  v.kickFrom = t + PLAZA_KICK.every * 1000;
  v.kicks.push({ t, n, aim: { x: aim.x / len, y: aim.y / len } });
  return true;
}
