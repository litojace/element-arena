/**
 * Who gives way to whom while a fight sounds: each effect goes through one
 * of three lanes into the effects bus, and what must be heard holds the
 * lanes under it down for a moment. Nothing is ever made louder.
 */

/**
 * `alerts`: a boss's warning, a hit on you, who is down; never held down.
 * `skills`: the champions' skills, at their approved levels (skill-audio/).
 * `small`: everything else (hits, moves, the boss's blows, the menus).
 */
export type Lane = "alerts" | "skills" | "small";

/**
 * How far each lane goes down (dB), and for how long it is held (s). Skills
 * make room for one another in skill-audio/make-room.ts; for all else, here.
 */
export interface Duck {
  skills?: number;
  small?: number;
  hold: number;
}
export const DUCKS = {
  /** While a boss warns: its first beats, over your own ultimate. */
  warning: { skills: 5, small: 7, hold: 0.7 },
  /** And the skills until its blow (at most this long), so you hear it land. */
  untilBlow: { skills: 8, hold: 1.6 },
  taken: { skills: 5, small: 6, hold: 0.15 },
  /** An ultimate goes off. */
  ultimate: { small: 5, hold: 0.9 },
} satisfies Record<string, Duck>;

/** Down in about 40 ms, back in about a third of a second (time constants). */
const DOWN = 0.012,
  BACK = 0.12;

export class MixBus {
  private lanes: Record<Lane, GainNode>;
  private held = {
    skills: { db: 0, until: 0 },
    small: { db: 0, until: 0 },
  };
  constructor(
    private ctx: BaseAudioContext,
    out: AudioNode,
  ) {
    const lane = () => {
      const gain = ctx.createGain();
      gain.connect(out);
      return gain;
    };
    this.lanes = { alerts: lane(), skills: lane(), small: lane() };
  }
  lane(name: Lane): AudioNode {
    return this.lanes[name];
  }
  /** Held for `atMost` seconds, if that is shorter. */
  duck(duck: Duck, atMost = duck.hold) {
    const now = this.ctx.currentTime,
      hold = Math.min(duck.hold, atMost);
    for (const name of ["skills", "small"] as const) {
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
