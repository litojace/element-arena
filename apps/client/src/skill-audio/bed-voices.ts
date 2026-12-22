/**
 * The loops that hold while a skill lasts, on Web Audio. Each is told when
 * its skill ends and fades out to finish right then; one whose skill is cut
 * short fades at once. The schedule is also the safety net: a bed whose
 * snapshots stop coming still ends on time.
 */

/** A bed to hold now: its loop, how loud, where, and how long it has left. */
export interface BedWanted {
  key: string;
  buffer: AudioBuffer;
  /** The loop's place in the buffer (s). */
  from: number;
  to: number;
  gain: number;
  pan: number;
  /** Where it plays into (its lane of the mix). */
  out: AudioNode;
  /** Seconds until its skill ends. */
  left: number;
  rise: number;
  fall: number;
}

/** Under another skill's sound a bed drops to `level` for `hold` s. */
const DIP = { level: 0.4, down: 0.01, hold: 0.15, back: 0.08 };
/** Cut short: gone in this long (s), without a click. */
export const CUT_FADE = 0.06;
/**
 * A new end this much earlier or later than the scheduled one moves it (s).
 * A snapshot can arrive late but never early, so later needs more.
 */
const EARLIER = 0.04,
  LATER = 0.1;
/** A level or side that moved less than this stays (no change per tick). */
const LEVEL_STEP = 0.06,
  PAN_STEP = 0.05;

interface Bed {
  source: AudioBufferSourceNode;
  /** How loud it is for this listener. */
  level: GainNode;
  /** Opens as it starts, closes as the skill ends. */
  gate: GainNode;
  /** Dips under another skill's sound. */
  room: GainNode;
  pan?: StereoPannerNode;
  gain: number;
  side: number;
  startsAt: number;
  endsAt: number;
  rise: number;
  fall: number;
}

export class BedVoices {
  private beds = new Map<string, Bed>();

  /** The beds holding now (for the measurements and the tests). */
  get playing() {
    return [...this.beds.keys()];
  }
  /** Hold exactly these: start the new ones, end those no longer here. */
  sync(ctx: AudioContext, wanted: readonly BedWanted[]) {
    const keys = new Set(wanted.map((bed) => bed.key));
    for (const key of this.beds.keys()) if (!keys.has(key)) this.cut(ctx, key);
    for (const bed of wanted) {
      const held = this.beds.get(bed.key);
      if (held) this.follow(ctx, held, bed);
      else this.start(ctx, bed);
    }
  }
  /** A sound of the skill `key` starts: every other skill's bed dips. */
  dip(ctx: AudioContext, key: string) {
    const t = ctx.currentTime;
    for (const [held, { room }] of this.beds) {
      if (held === key) continue;
      room.gain.cancelScheduledValues(t);
      room.gain.setTargetAtTime(DIP.level, t, DIP.down);
      room.gain.setTargetAtTime(1, t + DIP.hold, DIP.back);
    }
  }
  /** Fade every bed out now (leaving a match, a new audio context). */
  quiet(ctx: AudioContext | undefined) {
    if (ctx) for (const key of [...this.beds.keys()]) this.cut(ctx, key);
    this.beds.clear();
  }

  private start(ctx: AudioContext, wanted: BedWanted) {
    const t = ctx.currentTime;
    const source = ctx.createBufferSource(),
      level = ctx.createGain(),
      gate = ctx.createGain(),
      room = ctx.createGain(),
      pan = ctx.createStereoPanner?.();
    source.buffer = wanted.buffer;
    source.loop = true;
    source.loopStart = wanted.from;
    source.loopEnd = wanted.to;
    level.gain.value = wanted.gain;
    source.connect(gate).connect(room).connect(level);
    if (pan) {
      pan.pan.value = wanted.pan;
      level.connect(pan).connect(wanted.out);
    } else level.connect(wanted.out);
    const bed: Bed = {
      source,
      level,
      gate,
      room,
      pan,
      gain: wanted.gain,
      side: wanted.pan,
      startsAt: t,
      endsAt: t + wanted.left,
      rise: wanted.rise,
      fall: wanted.fall,
    };
    source.onended = () => {
      for (const node of [source, gate, room, level, pan]) node?.disconnect();
    };
    this.schedule(bed, t);
    // Anywhere in the loop, so two of them never beat together.
    source.start(t, wanted.from + Math.random() * (wanted.to - wanted.from));
    this.beds.set(wanted.key, bed);
  }
  private follow(ctx: AudioContext, bed: Bed, wanted: BedWanted) {
    const t = ctx.currentTime,
      endsAt = t + wanted.left,
      moved = endsAt - bed.endsAt;
    if (moved < -EARLIER || moved > LATER) {
      bed.endsAt = endsAt;
      this.schedule(bed, t);
    }
    if (Math.abs(wanted.gain - bed.gain) > bed.gain * LEVEL_STEP) {
      bed.gain = wanted.gain;
      bed.level.gain.setTargetAtTime(wanted.gain, t, 0.05);
    }
    if (bed.pan && Math.abs(wanted.pan - bed.side) > PAN_STEP) {
      bed.side = wanted.pan;
      bed.pan.pan.setTargetAtTime(wanted.pan, t, 0.05);
    }
  }
  /** The gate at `t` as scheduled: up over its rise, down to its end. */
  private openAt(bed: Bed, t: number) {
    const up = bed.rise > 0 ? (t - bed.startsAt) / bed.rise : 1,
      down = bed.fall > 0 ? (bed.endsAt - t) / bed.fall : 1;
    return Math.max(0, Math.min(1, up, down));
  }
  private schedule(bed: Bed, t: number) {
    const gate = bed.gate.gain;
    gate.cancelScheduledValues(t);
    gate.setValueAtTime(this.openAt(bed, t), t);
    const top = bed.startsAt + bed.rise,
      falls = bed.endsAt - bed.fall;
    if (top < falls) {
      if (top > t) gate.linearRampToValueAtTime(1, top);
      if (falls > t) gate.setValueAtTime(1, falls);
    }
    gate.linearRampToValueAtTime(0, Math.max(bed.endsAt, t + 0.01));
  }
  private cut(ctx: AudioContext, key: string) {
    const bed = this.beds.get(key)!;
    this.beds.delete(key);
    const t = ctx.currentTime,
      gate = bed.gate.gain;
    gate.cancelScheduledValues(t);
    gate.setValueAtTime(this.openAt(bed, t), t);
    gate.linearRampToValueAtTime(0, t + CUT_FADE);
    try {
      bed.source.stop(t + CUT_FADE + 0.01);
    } catch {
      /* Already stopped. */
    }
  }
}
