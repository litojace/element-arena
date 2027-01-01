/** The library's cuts under episode 2: on the beat, and away from the knocks. */
import { describe, expect, it } from "vitest";
import { RATE } from "../../scripts/series/sound/dsp";
import {
  dreadUnder,
  LIBRARY_CUES,
} from "../../scripts/series/episodes/ep2/sound/library-cues";
import { offBeat, playLibrary } from "../../scripts/series/sound/library";

const ON_BEAT_S = 0.012;
/** The chase's own end hit: its cue runs on past it, and rings out. */
const END_HIT = 28.4;
/** The box's four knocks begin here; music is out half a second before. */
const FIRST_KNOCK = 53.97,
  LAST_KNOCK_OVER = 55.7;

describe("episode 2's cues from the library", () => {
  it.each(LIBRARY_CUES)("$theme at $from s is cut on the beat", (cue) => {
    expect(offBeat(cue, cue.starts)).toBeLessThan(ON_BEAT_S);
    const ends = cue.starts + cue.to - cue.from;
    if (!cue.sinks && ends < END_HIT)
      expect(offBeat(cue, ends)).toBeLessThan(ON_BEAT_S);
  });
  it("keeps silent round the knocks", () => {
    for (const { from, to } of LIBRARY_CUES)
      expect(to <= FIRST_KNOCK - 0.5 || from >= LAST_KNOCK_OVER).toBe(true);
  });
  it("rests between two pieces in different keys", () => {
    LIBRARY_CUES.slice(1).forEach((cue, i) => {
      const before = LIBRARY_CUES[i];
      expect(cue.from).toBeGreaterThan(before.to);
      if (cue.theme !== before.theme)
        expect(cue.from - before.to).toBeGreaterThan(1);
    });
  });
});

describe("the dread under the ink tune", () => {
  const INK = 2,
    cue = dreadUnder(INK),
    [ear] = playLibrary([cue], 9);
  /** In dB, between two seconds after the ink tune's first note. */
  const loud = (from: number, to: number) => {
    const cut = ear.subarray((INK + from) * RATE, (INK + to) * RATE);
    return 10 * Math.log10(cut.reduce((s, v) => s + v * v, 0) / cut.length);
  };
  it("comes out of nothing and leaves nothing", () => {
    expect(loud(-1.3, -1.25)).toBeLessThan(loud(0, 1) - 20);
    expect(ear.subarray(cue.to * RATE + 1).every((v) => v === 0)).toBe(true);
  });
  it("is heard for more than six seconds", () => {
    expect(cue.to - cue.from).toBeGreaterThan(7);
    for (let t = -0.9; t < 5.3; t += 0.2)
      expect(loud(t, t + 0.2)).toBeGreaterThan(-50);
  });
  it("leaves the ink tune's first two notes to the ink", () => {
    expect(loud(0, 2.3)).toBeLessThan(loud(3.3, 3.6) - 8);
  });
  it("gets plainly thinner with each lamp that goes", () => {
    // (Between two lamps each time: shot 57, 0.3 to 2.6 s.)
    const left = [
      [3.3, 3.6],
      [4.0, 4.25],
      [4.6, 4.7],
      [5.07, 5.25],
    ].map(([from, to]) => loud(from, to));
    // (The violin itself grows by 4 dB just as the first lamp goes.)
    expect(left[1]).toBeLessThan(left[0] - 2);
    expect(left[2]).toBeLessThan(left[1] - 4);
    expect(left[3]).toBeLessThan(left[2] - 4);
  });
  it("has no pulse: a beat is hardly louder than what follows it", () => {
    // (The theme's whole seconds, 1.19 s apart: three semitones slower.)
    const second = 2 ** (3 / 12);
    for (const n of [19, 20]) {
      const beat = cue.from - INK + (n - cue.starts) * second;
      expect(
        loud(beat, beat + 0.15) - loud(beat + 0.6, beat + 0.9),
      ).toBeLessThan(6);
    }
  });
});
