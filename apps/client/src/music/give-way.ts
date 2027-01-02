/**
 * Music that gives way to another sound while that one is heard, and only
 * then: `other` itself moves the music's level down, as its own loudness
 * goes (a side chain of plain audio nodes: nothing is timed, and nothing
 * happens while `other` rests).
 */

/** The music's level under `other` at its full: 6 dB down. */
export const UNDER = 0.5;
/** `other`'s own level (its mean size): under the first it isn't heard, and
 *  from the second on it is heard whole. */
const HEARD = { from: 0.0016, full: 0.004 };
/** How its level is read (a time constant, s): a gust, never its grain. */
const READ_S = 0.1;
/** How long it counts as heard after it stops, so that the music doesn't
 *  climb between two sounds close together, and how little of that counts. */
const KEPT = { s: 1.2, of: 1 / 3 };
/** How the music moves, twice over so that it neither starts nor ends with a
 *  jerk. With the rest: about a second down, and two back. */
const MOVES_S = 0.25;
/** Points of a shaper's curve, an odd number: one of them is silence. */
const POINTS = 2049;

/** From 0 to 1 with no corner at either end. */
function eased(x: number) {
  const in01 = Math.min(1, Math.max(0, x));
  return in01 * in01 * (3 - 2 * in01);
}

/** How much `other` is heard at `size`, 0 to 1. */
export const heardAt = (size: number) =>
  eased((size - HEARD.from) / (HEARD.full - HEARD.from));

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
 * A running mean over about `seconds`. (Not a biquad lowpass: this far down Chromium's, in single
 * precision, settles at up to three times what goes in.)
 */
function smoothed(ctx: BaseAudioContext, seconds: number) {
  const keeps = Math.exp(-1 / (seconds * ctx.sampleRate));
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
  const heard = shaper(ctx, (x) => heardAt(Math.abs(x) * most));
  const dip = shaper(ctx, (x) => (UNDER - 1) * eased(x / KEPT.of));
  const steps = [
    near,
    size,
    smoothed(ctx, READ_S),
    heard,
    smoothed(ctx, KEPT.s),
    dip,
    smoothed(ctx, MOVES_S),
    smoothed(ctx, MOVES_S),
  ];
  const last = steps.reduce((from, to) => from.connect(to), other);
  last.connect(level);
  /** The music is over: `other` goes on without it. */
  return () => {
    other.disconnect(near);
    last.disconnect();
  };
}
