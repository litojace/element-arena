/** The wind players: a low reed, a comedian by birth, and the brass. */
import { envelope, filter, randomFrom, sound } from "../dsp";
import { hertz, type Note } from "./notes";
import { sawtooth } from "./sawtooth";

/** What a bassoon's wood lets through best, in Hz: where, how wide, how much. */
const REED_WOOD = [
  { hz: 460, wide: 210, loud: 1 },
  { hz: 1150, wide: 330, loud: 0.34 },
  { hz: 2100, wide: 600, loud: 0.1 },
] as const;
const REED_TONES = 18;
/** Short and dry, or sung. */
export function reed({ high, for: lasts, loud = 1 }: Note, seed: number) {
  const hz = hertz(high),
    random = randomFrom(seed),
    seconds = lasts + 0.05,
    breath = filter("band", 900, 0.8);
  const tones = Array.from({ length: REED_TONES }, (_, i) => {
    const at = hz * (i + 1);
    return {
      n: i + 1,
      loud:
        0.05 / (i + 1) +
        REED_WOOD.reduce(
          (sum, it) =>
            sum + it.loud * Math.exp(-(((at - it.hz) / it.wide) ** 2)),
          0,
        ),
      first: random() * 6.283,
    };
  });
  const gain =
    0.4 / Math.sqrt(tones.reduce((sum, it) => sum + it.loud ** 2, 0));
  let turn = 0;
  return sound(seconds, (t) => {
    // It comes up to its note from a hair under, and only a long one shakes.
    const scoops = -0.02 * Math.exp(-t / 0.018),
      shakes = 0.006 * Math.min(1, Math.max(0, t - 0.18) / 0.2);
    turn +=
      (2 * Math.PI * hz * (1 + scoops + shakes * Math.sin(35 * t))) / 48_000;
    // The upper tones speak later: that is the "b" at its start.
    const speaks = 1 - Math.exp(-t / 0.014);
    let v = 0;
    for (const it of tones)
      v += it.loud * (it.n > 4 ? speaks : 1) * Math.sin(it.n * turn + it.first);
    const puff =
      breath.run(random() * 2 - 1) * (0.02 + 0.3 * Math.exp(-t / 0.02));
    return loud * (gain * v + 0.12 * puff) * envelope(t, seconds, 0.014, 0.045);
  });
}

/** Three horns and what is under them: the louder, the brighter. */
const HORNS = [-5, 1, 6] as const;
export function brass(
  { high, for: lasts, loud = 1 }: Note,
  { bright, swells = 0 }: { bright: number; swells?: number },
  seed: number,
) {
  const hz = hertz(high),
    random = randomFrom(seed),
    seconds = lasts + 0.12,
    saws = HORNS.map((cents) => ({
      saw: sawtooth(random()),
      off: 2 ** (cents / 1200),
    })),
    bell = filter("low", 400, 0.8),
    mellow = filter("low", 400, 0.6);
  return sound(seconds, (t, i) => {
    const bite = Math.exp(-t / 0.09),
      grows = swells ? 1 - swells + swells * Math.min(1, t / lasts) ** 1.6 : 1;
    if (i % 32 === 0) {
      const opens = 260 + (700 + 2600 * bite) * bright * grows;
      bell.tune(opens, 0.8);
      mellow.tune(opens * 1.6, 0.6);
    }
    const lips = 1 - 0.03 * Math.exp(-t / 0.02),
      all = saws.reduce((sum, { saw, off }) => sum + saw(hz * off * lips), 0);
    return (
      0.24 *
      loud *
      grows *
      (0.72 + 0.5 * bite) *
      mellow.run(bell.run(all)) *
      envelope(t, seconds, 0.022, 0.11)
    );
  });
}
