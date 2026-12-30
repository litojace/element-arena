/** The library's music in episode 1: cut on the beat, and in the right places
 *  (scripts/series/sound/library-pieces.ts). */
import { describe, expect, it } from "vitest";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";
import { offBeat, THEMES } from "../../scripts/series/sound/library";
import {
  isFromLibrary,
  libraryCueOf,
} from "../../scripts/series/sound/library-pieces";

const ON_BEAT_S = 0.012;
/** Music is gone this long before a knock. */
const HUSH_S = 0.5;
const { music, sounds } = EPISODE_1.script;
const cues = music.filter(isFromLibrary);

describe("episode 1's cues from the library", () => {
  it("are two, and each is one piece over its cuts", () => {
    expect(cues.map(({ piece }) => piece)).toEqual([
      "everyday-visitor",
      "everyday-off",
    ]);
  });
  it.each(cues)("$piece starts in time and ends on a beat", (cue) => {
    const cut = libraryCueOf(cue);
    // On a beat, or half a beat before one: a pickup.
    const pickup = cut.starts + 30 / THEMES[cut.theme].bpm;
    expect(
      Math.min(offBeat(cut, cut.starts), offBeat(cut, pickup)),
    ).toBeLessThan(ON_BEAT_S);
    expect(offBeat(cut, cut.starts + cut.to - cut.from)).toBeLessThan(
      ON_BEAT_S,
    );
  });
  it("are over before a knock", () => {
    for (const { at } of sounds.filter(({ kind }) => kind.endsWith("-knock")))
      for (const { from, to } of cues)
        expect(to <= at - HUSH_S || from > at).toBe(true);
  });
});
