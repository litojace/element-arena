/**
 * A song cued over the scene's own (a story comic's song, from the burst's
 * KRUMP; owner, 21 Dec: "Nhạc từ lúc KRUMP"): one of the owner's
 * recordings, already decoded, played from a chosen moment in it through
 * the music bus (so the Music slider, its limiter and mute apply), while
 * the scene's song is held down under it (audio.ts `holdMusic`).
 *
 * It rises over a short ramp and falls over a longer one, never a hard
 * start or stop (CLAUDE.md, "Effects fade in and out, never blink"), and
 * it loops the whole song from the top if it plays that long.
 */

/**
 * How the song comes in: towards its level with this time constant (s), so
 * the downbeat it starts on is heard with the KRUMP (63% of its level in
 * 0.13 s) while the whole rise takes about half a second (95% by 0.4 s,
 * 98% by 0.52 s), never a cut.
 */
export const SONG_RISE_TAU = 0.13;
/** How long it takes to go (s), as the scene's song comes back. */
export const SONG_FALL_S = 1;

export interface CuedSong {
  /** Fade the song out over `fall` seconds, then let it go. */
  end(fall?: number): void;
}

/**
 * Play `buffer` from `from` seconds into it, at `level`, into `bus` now:
 * from silence up to its level (SONG_RISE_TAU).
 */
export function cueSong(
  ctx: BaseAudioContext,
  bus: AudioNode,
  buffer: AudioBuffer,
  from: number,
  level: number,
): CuedSong {
  const source = ctx.createBufferSource(),
    gain = ctx.createGain();
  const t = ctx.currentTime;
  source.buffer = buffer;
  source.loop = true;
  gain.gain.setValueAtTime(0, t);
  gain.gain.setTargetAtTime(level, t, SONG_RISE_TAU);
  source.connect(gain).connect(bus);
  source.onended = () => gain.disconnect();
  // A moment past the song's end comes round from the top, as its loop.
  source.start(t, buffer.duration > 0 ? from % buffer.duration : 0);
  let ended = false;
  return {
    end(fall = SONG_FALL_S) {
      if (ended) return;
      ended = true;
      const now = ctx.currentTime;
      // From wherever it is now (still rising, or at its level).
      const at = gain.gain.value;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(at, now);
      gain.gain.linearRampToValueAtTime(0, now + fall);
      try {
        source.stop(now + fall + 0.05);
      } catch {
        /* Already stopped. */
      }
    },
  };
}
