/**
 * A recorded sound held for as long as it is wanted (audio.ts `hold`): a
 * recording with loop points, faded in, going round without a seam until
 * it is ended, which fades it out. Everything else on the effects bus
 * plays once (audio.ts `sfx`).
 */
export interface HeldSound {
  /** Bring it to `share` of its level over `seconds`, from now. */
  level(share: number, seconds: number): void;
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
  source.connect(level).connect(bus);
  source.onended = () => {
    source.disconnect();
    level.disconnect();
    ended?.();
  };
  // The fade it is on (shares of `gain`): the next one starts from where
  // this one has come to.
  let fade = { from: 0, to: 0, at, seconds: 0 };
  const heard = (now: number) => {
    const past = fade.seconds ? (now - fade.at) / fade.seconds : 1;
    return fade.from + (fade.to - fade.from) * Math.min(1, Math.max(0, past));
  };
  const turn = (to: number, seconds: number, now: number) => {
    fade = { from: heard(now), to, at: now, seconds };
    level.gain.cancelScheduledValues(now);
    level.gain.setValueAtTime(gain * fade.from, now);
    level.gain.linearRampToValueAtTime(gain * to, now + seconds);
  };
  turn(1, HELD_FADE_IN, at);
  source.start(at, loop.from);
  let going = true;
  return {
    level(share, seconds) {
      if (going) turn(share, seconds, Math.max(at, ctx.currentTime));
    },
    end(seconds) {
      if (!going) return;
      going = false;
      const now = Math.max(at, ctx.currentTime);
      turn(0, seconds, now);
      source.stop(now + seconds + 0.02);
    },
  };
}
