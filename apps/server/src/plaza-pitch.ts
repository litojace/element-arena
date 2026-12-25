import {
  PLAZA_PITCH,
  PLAZA_STEP_MS,
  inPitch,
  plazaBody,
  type PlazaPitchState,
  type PlazaProfile,
} from "../../../packages/shared/src/plaza.js";
import {
  BALL_CONTACT,
  PLAZA_KICK,
  type BallRules,
  type PitchSide,
  type Way,
} from "../../../packages/shared/src/plaza-ball.js";
import {
  PITCH_NEAR,
  WalkLog,
  pitchMatch,
  stepPitch,
  type PitchBot,
  type PitchKick,
  type PitchMatch,
  type PitchPerson,
} from "../../../packages/shared/src/plaza-pitch.js";

/**
 * Orb Ball in one Plaza copy: the match that counts, who plays on which side,
 * and the three bots that fill it up to four (owner, 25 Dec 2026: "giảm bot
 * xuống còn 3 đi, người chơi nữa là 4 cho đỡ rối"). Pure state: plaza.ts
 * steps it with the paths it walked its visitors along.
 */

/** The pitch bots, named as the townsfolk are: a role, not "Blue Bot" ("Red
 * Bot scored a goal" read as a test). The first always wears blue and the
 * second red; the third joins the side that is short of one. */
export const PITCH_BOTS = [
  { name: "Striker", character: "voltkit", number: 9, side: 0 },
  { name: "Captain", character: "cindrake", number: 4, side: 1 },
  { name: "Winger", character: "tidefin", number: 7, side: 1 },
] as const;

export const PITCH_ROSTER = {
  /** A side is two: with fewer players on it, bots make it up. */
  side: 2,
  /** You play once you have been on the pitch this long (ms): crossing it
   * sends no bot off. */
  joinMs: 700,
  /** You have left once you are this far off it for this long (px, ms). */
  off: 50,
  leaveMs: 2500,
  /** A bot goes off only with the ball this far from it (px), or this long
   * after its turn came (ms), but never while it is touching the ball. */
  clear: 110,
  waitMs: 5000,
} as const;

/** What the match keeps about a visitor (Visitor.pitch in plaza.ts). */
export interface PitchVisitor {
  /** The ball rules their browser runs. */
  rules: BallRules;
  /** The path their inputs walked them along. */
  log: WalkLog;
  /** Shots asked for and not yet taken, and the newest input taken. */
  kicks: (PitchKick & { n: number })[];
  kickedN: number;
  /** When they may shoot again (ms on the step clock). */
  kickFrom: number;
}
export const pitchVisitor = (rules: BallRules): PitchVisitor => ({
  rules,
  log: new WalkLog(),
  kicks: [],
  kickedN: 0,
  kickFrom: -Infinity,
});
/** The rules a browser says it knows (plaza-join's `ball`). */
export const ballRulesOf = (said: unknown): BallRules =>
  typeof said === "number" && said >= 2 ? 2 : 1;

/** A visitor as the match sees them. */
export interface PitchPlayer {
  key: string;
  id: number;
  pitch: PitchVisitor;
}
interface Seat {
  id: number;
  side: PitchSide | null;
  /** On the pitch since (ms), or off it since. */
  onAt: number | null;
  offAt: number | null;
}
export interface GameBot extends PitchBot {
  key: string;
  profile: PlazaProfile;
  /** Counts its shirt changes, so browsers are told. */
  version: number;
  /** When it was first asked to go off (ms), while it hasn't. */
  askedOff: number | null;
}

export class PitchGame {
  readonly match: Omit<PitchMatch, "bots"> & { bots: GameBot[] };
  /** The three bots: always in the match, playing or at the touchline. */
  private readonly squad: readonly GameBot[];
  readonly score: [number, number] = [0, 0];
  private seats = new Map<string, Seat>();

  constructor(copy: number, now: number, nextId: () => number) {
    this.squad = PITCH_BOTS.map((b, i) => {
      const id = nextId(),
        side = b.side as PitchSide;
      return {
        key: `bot:${copy}:${i}`,
        id,
        side,
        out: false,
        body: plazaBody(
          side === 0 ? PLAZA_PITCH.x0 + 150 : PLAZA_PITCH.x1 - 150,
          PLAZA_PITCH.y0 + 160 + (i % 2) * 180,
        ),
        stick: { x: 0, y: 0 },
        aim: { x: side === 0 ? 1 : -1, y: 0 },
        rest: 0,
        version: 1,
        askedOff: null,
        profile: {
          id,
          name: b.name,
          title: null,
          titleColor: null,
          level: null,
          character: b.character,
          skin: null,
          bot: true,
          kit: { side, number: b.number },
        },
      };
    });
    this.match = { ...pitchMatch(now), bots: [...this.squad] };
  }

  /** The side a visitor plays on, if they play. */
  sideOf(key: string): PitchSide | null {
    return this.seats.get(key)?.side ?? null;
  }

  /** Who scored, by walker id. */
  private keyOf(id: number | null, players: readonly PitchPlayer[]) {
    return (
      players.find((p) => p.id === id)?.key ??
      this.squad.find((b) => b.id === id)?.key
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
    this.seat(now, players);
    this.roster(now);
    const people = players
      .filter((p) => {
        const b = p.pitch.log.at(now);
        return b && inPitch(b.x, b.y, PITCH_NEAR + 60);
      })
      .map((p) => this.person(p));
    while (m.t + PLAZA_STEP_MS <= now + 1e-6) {
      const goal = stepPitch(m, people);
      if (!goal) continue;
      this.score[goal.side]++;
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
      side: this.sideOf(p.key),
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

  /** Who is on the pitch to play, and on which side. */
  private seat(now: number, players: readonly PitchPlayer[]) {
    const here = new Set(players.map((p) => p.key));
    for (const key of this.seats.keys())
      if (!here.has(key)) this.seats.delete(key);
    for (const p of players) {
      const b = p.pitch.log.at(now),
        s = this.seats.get(p.key);
      if (b && inPitch(b.x, b.y, s?.side != null ? PITCH_ROSTER.off : 0)) {
        if (!s) {
          this.seats.set(p.key, {
            id: p.id,
            side: null,
            onAt: now,
            offAt: null,
          });
          continue;
        }
        s.offAt = null;
        if (s.side === null && now - s.onAt! >= PITCH_ROSTER.joinMs)
          s.side = this.shortSide();
      } else if (s) {
        if (s.side === null) this.seats.delete(p.key);
        else {
          s.offAt ??= now;
          if (now - s.offAt >= PITCH_ROSTER.leaveMs) this.seats.delete(p.key);
        }
      }
    }
  }
  private playersOn(side: PitchSide) {
    let n = 0;
    for (const s of this.seats.values()) if (s.side === side) n++;
    return n;
  }
  /** The side a newcomer joins: fewer players, then fewer in all, then blue. */
  private shortSide(): PitchSide {
    const all = (side: PitchSide) =>
      this.playersOn(side) * 100 +
      this.squad.filter((b) => !b.out && b.side === side).length;
    return all(1) < all(0) ? 1 : 0;
  }

  /** Bots make each side up to two, three of them at most. */
  private roster(now: number) {
    const need = ([0, 1] as const).map((side) =>
        Math.max(0, PITCH_ROSTER.side - this.playersOn(side)),
      ),
      [blue, red, third] = this.squad;
    this.want(blue, need[0] > 0, now);
    this.want(red, need[1] > 0, now);
    // The third plays where two are missing; with nobody on the pitch both
    // sides miss two, and it stays where it is.
    const short: PitchSide | null =
      need[0] === PITCH_ROSTER.side && need[1] === PITCH_ROSTER.side
        ? third.side
        : need[0] === PITCH_ROSTER.side
          ? 0
          : need[1] === PITCH_ROSTER.side
            ? 1
            : null;
    // It changes its shirt off the pitch, never on it.
    if (short !== null && third.side !== short) {
      if (third.out && !inPitch(third.body.x, third.body.y, 10)) {
        third.side = short;
        third.profile = {
          ...third.profile,
          kit: { ...third.profile.kit!, side: short },
        };
        third.version++;
      } else return this.want(third, false, now);
    }
    this.want(third, short !== null, now);
  }
  private want(bot: GameBot, plays: boolean, now: number) {
    if (plays) {
      bot.askedOff = null;
      bot.out = false;
      return;
    }
    if (bot.out) return;
    bot.askedOff ??= now;
    const m = this.match,
      d = Math.hypot(bot.body.x - m.ball.x, bot.body.y - m.ball.y),
      late = now - bot.askedOff > PITCH_ROSTER.waitMs;
    if (m.ball.lock > 0 || d > (late ? BALL_CONTACT + 20 : PITCH_ROSTER.clear))
      bot.out = true;
  }

  /** The match as one browser needs it to run it on (`mine`: the moment of
   * their own body in the snapshot, on the step clock). */
  view(key: string, mine: number, players: readonly PitchPlayer[]) {
    const m = this.match,
      r = (n: number, k = 100) => Math.round(n * k) / k;
    const pitch: PlazaPitchState = {
      at: r(m.t - mine),
      side: this.sideOf(key),
      bots: m.bots.map((b) => [
        b.id,
        b.side,
        b.out ? 1 : 0,
        r(b.body.x),
        r(b.body.y),
        r(b.stick.x, 1000),
        r(b.stick.y, 1000),
        r(b.rest),
      ]),
      players: players
        .filter((p) => {
          const b = p.key !== key && p.pitch.log.at(m.t);
          return b && inPitch(b.x, b.y, PITCH_NEAR);
        })
        .map((p) => [p.id, this.sideOf(p.key) ?? -1, p.pitch.rules]),
      last: m.last ?? 0,
      ...(m.shy ? { shy: [m.shy.id, r(m.shy.left)] as [number, number] } : {}),
      think: r(m.think),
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
