import type { ClipVoice } from "./skill-audio";

/**
 * How the skills of a crowded fight make room for one another, so a hit
 * still stands out (measured: docs/audio/skill-sounds.md, "Room in a crowded
 * fight"). A skill on its own sounds exactly as its kit says.
 */

/** Others' sounds: this much of each (s), then a quick fade. */
export const OTHERS_TAIL = { keep: 0.2, fade: 0.1 };

/**
 * Others' sounds come in this much lower (dB) for each sound past the first
 * that started in the last `span` seconds, down to `most`.
 */
export const CROWD = { span: 0.3, step: 3, most: 12 };
/**
 * How much of that each kind takes. Basics and pulses, the many, all of it;
 * a wind-up or an ultimate is a warning and takes none.
 */
const SHARE = { small: 1, skill: 0.5, warning: 0 };
export type Weight = keyof typeof SHARE;

/** Counts the sounds that start, to say how much lower another's comes in. */
export class Crowd {
  private starts: number[] = [];

  /** A sound starts at `now`: the gain it takes if it is somebody else's. */
  join(now: number, weight: Weight) {
    this.starts = this.starts.filter((at) => now - at < CROWD.span);
    const others = Math.max(0, this.starts.length - 1);
    this.starts.push(now);
    const down = Math.min(CROWD.most, CROWD.step * others) * SHARE[weight];
    return 10 ** (-down / 20);
  }
  clear() {
    this.starts = [];
  }
}

/**
 * Your sounds: once `after` seconds old, one drops to `level` as you use
 * another skill. Its strike is over; only its ring makes room.
 */
export const OWN_RING = { after: 0.25, level: 0.25, fade: 0.08 };

/** Your sounds that may still ring. */
export class OwnRings {
  private rings: { ability: string; at: number; voice: ClipVoice }[] = [];

  add(ability: string, now: number, voice: ClipVoice) {
    this.rings.push({ ability, at: now, voice });
  }
  /** You use this ability now: what rang on of the others makes room. */
  yieldTo(ability: string, now: number) {
    this.rings = this.rings.filter((ring) => {
      if (ring.ability === ability || now - ring.at < OWN_RING.after)
        return now - ring.at < LONGEST;
      ring.voice.fade(OWN_RING.fade, OWN_RING.level);
      return false;
    });
  }
  clear() {
    this.rings = [];
  }
}
/** No clip rings longer than this (s). */
const LONGEST = 3;
