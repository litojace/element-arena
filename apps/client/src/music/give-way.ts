/**
 * Music that gives way to another sound while that one is heard, and only
 * then: `other` itself moves the music's level down, as its own loudness
 * goes (a side chain of plain audio nodes: nothing is timed, and nothing
 * happens while `other` rests).
 */

/** The music's level under `other` at its full: 6 dB down. */
export const UNDER = 0.5;
/** `other`'s own level (its mean size): under the first it isn't heard, and
 *  from the second on the music is all the way down. */
const HEARD = { from: 0.0016, full: 0.005 };
/** How quickly the music follows (a time constant, s), twice over so that it
 *  neither starts nor ends with a jerk: a gust's swell, never its grain. */
const FOLLOWS_S = 0.12;
/** Points of a shaper's curve, an odd number: one of them is silence. */
const POINTS = 2049;

/** How far the level goes down for `other` at `size`, 0 to 1 - UNDER. */
export function dipAt(size: number) {
  const { from, full } = HEARD;
  const x = Math.min(1, Math.max(0, (size - from) / (full - from)));
  return (1 - UNDER) * x * x * (3 - 2 * x);
}

/** A shaper that answers `of(input)`, for inputs from -1 to 1. */
function shaper(ctx: BaseAudioContext, of: (x: number) => number) {
  const node = ctx.createWaveShaper();
  const middle = (POINTS - 1) / 2;
  node.curve = Float32Array.from({ length: POINTS }, (_, i) =>
    of((i - middle) / middle),
  );
  return node;
}

/**
 * A running mean. (Not a biquad lowpass: this far down Chromium's, in single
 * precision, settles at up to three times what goes in.)
 */
function smoothed(ctx: BaseAudioContext) {
  const keeps = Math.exp(-1 / (FOLLOWS_S * ctx.sampleRate));
  return ctx.createIIRFilter([1 - keeps], [1, -keeps]);
}

/** `level` (a gain's) is its own value less the dip `other` asks for. */
export function giveWay(
  ctx: BaseAudioContext,
  other: AudioNode,
  level: AudioParam,
) {
  // (The curves are finest over what matters: 1 is four times `full`.)
  const most = HEARD.full * 4;
  const near = ctx.createGain();
  near.gain.value = 1 / most;
  const size = shaper(ctx, Math.abs);
  const dip = shaper(ctx, (x) => -dipAt(Math.abs(x) * most));
  other
    .connect(near)
    .connect(size)
    .connect(smoothed(ctx))
    .connect(smoothed(ctx))
    .connect(dip);
  dip.connect(level);
  /** The music is over: `other` goes on without it. */
  return () => {
    other.disconnect(near);
    dip.disconnect();
  };
}
