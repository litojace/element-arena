import { describe, expect, it } from "vitest";
import { VERSIONS } from "../../scripts/instagram/launch-reel/hits";
import { duckAt, mixHits } from "../../scripts/instagram/hits-mix";
import { RATE } from "../../scripts/instagram/launch-reel/pcm";
import { FADE_FRAMES } from "../../scripts/instagram/launch-reel/plan";
import { offBeat } from "../../scripts/instagram/launch-reel/song";
import {
  CUTS,
  cutOf,
  reelFrame,
} from "../../scripts/instagram/launch-reel/timing";

describe("the launch Reel's timing", () => {
  it("cuts on the song's beat, within a frame", () => {
    for (const { shot, start } of CUTS.slice(1))
      expect(Math.abs(offBeat(start + FADE_FRAMES / 2)), shot).toBeLessThan(1);
  });

  it("plays each hit while its shot is on screen, one or two a shot", () => {
    for (const hits of Object.values(VERSIONS)) {
      const count = new Map<string, number>();
      for (const { what, shot, at } of hits) {
        const { start, frames } = cutOf(shot);
        const frame = reelFrame(shot, at);
        expect(frame, what).toBeGreaterThanOrEqual(start);
        expect(frame, what).toBeLessThan(start + frames - FADE_FRAMES);
        count.set(shot, (count.get(shot) ?? 0) + 1);
      }
      expect(Math.max(...count.values())).toBeLessThanOrEqual(2);
    }
  });

  it("lowers the song 3 dB under a hit, and leaves it alone elsewhere", () => {
    expect(duckAt(5, [5])).toBeCloseTo(0.708, 3);
    expect(duckAt(5.29, [5])).toBeCloseTo(0.708, 3);
    expect(duckAt(4.9, [5])).toBe(1);
    expect(duckAt(5.6, [5])).toBe(1);
    expect(duckAt(1, [])).toBe(1);
  });

  // It wrote a track with no numbers in it, heard as a second at full level.
  it("stops at a sound that is silent instead of mixing it", () => {
    const seconds = (s: number, v: number) =>
      new Float32Array(s * RATE * 2).fill(v);
    expect(() =>
      mixHits(
        seconds(4, 0.1),
        [{ at: 1, sounds: [{ sound: seconds(1, 0), db: 0 }] }],
        4,
      ),
    ).toThrow("the sound at 1.00 s is silent");
  });
});
