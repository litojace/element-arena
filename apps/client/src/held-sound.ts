/**
 * A recorded sound held for as long as it is wanted (audio.ts `hold`): a
 * recording with loop points, faded in, going round without a seam until
 * it is ended, which fades it out. Everything else on the effects bus
 * plays once (audio.ts `sfx`).
 */
export interface HeldSound {
  /** Fade it out over `seconds`, from now; once. */
  end(seconds: number): void;
}

/** Where a recording goes round, in seconds into it. */
export interface LoopPoints {
  from: number;
  to: number;
}

/** How long it takes to come in (s): no click, and no wait. */
export const HELD_FADE_IN = 0.25;

/** Play `buffer` round and round into `bus` at `gain`, from `at` (s). */
export function holdSound(
  ctx: BaseAudioContext,
  bus: AudioNode,
  buffer: AudioBuffer,
  loop: LoopPoints,
  gain: number,
  at: number,
  ended?: () => void,
): HeldSound {
  const source = ctx.createBufferSource(),
    level = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = loop.from;
  source.loopEnd = loop.to;
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(gain, at + HELD_FADE_IN);
  source.connect(level).connect(bus);
  source.onended = () => {
    source.disconnect();
    level.disconnect();
    ended?.();
  };
  source.start(at, loop.from);
  let going = true;
  return {
    end(seconds) {
      if (!going) return;
      going = false;
      const now = Math.max(at, ctx.currentTime);
      // From where the fade in had come to, if it hadn't finished.
      const from = gain * Math.min(1, (now - at) / HELD_FADE_IN);
      level.gain.cancelScheduledValues(now);
      level.gain.setValueAtTime(from, now);
      level.gain.linearRampToValueAtTime(0, now + seconds);
      source.stop(now + seconds + 0.02);
    },
  };
}
