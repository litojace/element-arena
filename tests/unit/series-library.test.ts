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
const FIRST_KNOCK = 54.87,
  LAST_KNOCK_OVER = 56.6;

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
  const [ear] = playLibrary([dreadUnder(1)], 8);
  const loud = (from: number, to: number) => {
    const cut = ear.subarray(from * RATE, to * RATE);
    return 10 * Math.log10(cut.reduce((s, v) => s + v * v, 0) / cut.length);
  };
  it("comes out of nothing and leaves nothing", () => {
    expect(loud(1, 1.2)).toBeLessThan(loud(3, 4) - 20);
    expect(ear.subarray(6.9 * RATE + 1).every((v) => v === 0)).toBe(true);
  });
  it("has no pulse: a beat is hardly louder than what follows it", () => {
    // (Its seconds are 1.19 s here: three semitones slower.)
    for (const beat of [2, 3].map((n) => 1 + n * 2 ** (3 / 12)))
      expect(
        loud(beat, beat + 0.15) - loud(beat + 0.6, beat + 0.9),
      ).toBeLessThan(6);
  });
});
