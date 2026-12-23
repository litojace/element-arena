/**
 * Who gives way to whom while a fight sounds: each effect goes through one
 * of three lanes into the effects bus, and what must be heard holds the
 * lanes under it down for a moment. Nothing is ever made louder.
 */

/**
 * `alerts`: a boss's warning, a hit on you, who is down; never held down.
 * `skills`: the champions' skills, at their approved levels (skill-audio/),
 *   and a knockout finish's sounds (sounds/knockout-sounds.ts).
 * `ultimate`: your own ultimate's, one of the skills: it rings on for
 * seconds, so a boss's warning holds it further down than the rest.
 * `small`: everything else (hits, moves, the boss's blows, the menus).
 */
export type Lane = "alerts" | "skills" | "ultimate" | "small";
type Held = Exclude<Lane, "alerts">;

/**
 * How far each lane goes down (dB), and for how long it is held (s). Skills
 * make room for one another in skill-audio/make-room.ts; for all else, here.
 */
export interface Duck extends Partial<Record<Held, number>> {
  hold: number;
}
export const DUCKS = {
  /**
   * While a boss warns: its first beats. Your own ultimate, still ringing,
   * goes 6 further than the skills around it.
   */
  warning: { skills: 5, ultimate: 6, small: 7, hold: 0.7 },
  /** And the skills until its blow (at most this long), so you hear it land. */
  untilBlow: { skills: 5, ultimate: 6, hold: 1.6 },
  taken: { skills: 5, small: 6, hold: 0.15 },
  /** An ultimate goes off. */
  ultimate: { small: 5, hold: 0.9 },
} satisfies Record<string, Duck>;

/** Down in about 40 ms, back in about a third of a second (time constants). */
const DOWN = 0.012,
  BACK = 0.12;

export class MixBus {
  private lanes: Record<Lane, GainNode>;
  private held: Record<Held, { db: number; until: number }> = {
    skills: { db: 0, until: 0 },
    ultimate: { db: 0, until: 0 },
    small: { db: 0, until: 0 },
  };
  constructor(
    private ctx: BaseAudioContext,
    out: AudioNode,
  ) {
    const lane = (into: AudioNode) => {
      const gain = ctx.createGain();
      gain.connect(into);
      return gain;
    };
    const skills = lane(out);
    this.lanes = {
      alerts: lane(out),
      skills,
      ultimate: lane(skills),
      small: lane(out),
    };
  }
  lane(name: Lane): AudioNode {
    return this.lanes[name];
  }
  /** Held for `atMost` seconds, if that is shorter. */
  duck(duck: Duck, atMost = duck.hold) {
    const now = this.ctx.currentTime,
      hold = Math.min(duck.hold, atMost);
    for (const name of Object.keys(this.held) as Held[]) {
      const db = duck[name];
      if (!db) continue;
      // Two at once: the deeper one, until the later end.
      const held = this.held[name];
      const still = held.until > now;
      held.db = still ? Math.max(held.db, db) : db;
      held.until = Math.max(held.until, now + hold);
      const gain = this.lanes[name].gain;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(10 ** (-held.db / 20), now, DOWN);
      gain.setTargetAtTime(1, held.until, BACK);
    }
  }
}
