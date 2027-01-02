import { describe, expect, it } from "vitest";
import { semitones } from "../../scripts/series/sound/dsp";
import { endsIn, offBeat, THEMES } from "../../scripts/series/sound/library";
import { cutShot } from "../../scripts/series/episodes/ep3/plan/cut";
import { STAIR_STEPS } from "../../scripts/series/episodes/ep3/plan/moments";
import {
  ARRIVING,
  MOST_BENT,
  onTheFilm,
  THE_REST,
} from "../../scripts/series/episodes/ep3/sound/library-cues";

/** A theme is heard for this long, or it is no music (the owner, 31 Dec). The
 *  keyhole is the one a little under it. */
const LONG_ENOUGH_S = 5.3;

describe("episode 3's music from the library", () => {
  const arriving = ARRIVING.map(onTheFilm),
    [stairs, tiptoe] = arriving;

  it("plays long enough to be music, and is not bent out of shape", () => {
    for (const cue of arriving) {
      expect(cue.to - cue.from).toBeGreaterThanOrEqual(LONG_ENOUGH_S);
      expect(Math.abs(cue.tuned ?? 0)).toBeLessThanOrEqual(MOST_BENT);
    }
  });

  it("goes up the stairs on Voltkit's feet", () => {
    const eighth = 30 / THEMES.everyday.bpm / semitones(stairs.tuned ?? 0),
      first = STAIR_STEPS[0][0];
    for (const at of STAIR_STEPS.flat()) {
      const steps = (at - first) / eighth;
      expect(Math.abs(steps - Math.round(steps)) * eighth).toBeLessThan(0.035);
    }
  });

  it("stops on a beat wherever the cut puts its end", () => {
    for (const cue of [...ARRIVING, ...THE_REST].filter((it) => it.beats)) {
      const film = onTheFilm(cue);
      expect(offBeat(film, endsIn(film))).toBeLessThan(0.012);
    }
  });

  it("leaves what is said of the stairs and of the elevator bare", () => {
    const from = (shot: string) => cutShot(shot).at;
    expect(stairs.to).toBeLessThan(from("5"));
    expect(tiptoe.from).toBeGreaterThanOrEqual(from("8"));
    expect(tiptoe.to).toBeLessThan(from("10") + 0.2);
  });
});
