/** The black card that says which night comes next (the owner, 29 Dec). */
import { describe, expect, it } from "vitest";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";
import {
  EARLIER,
  TIME_CARD,
} from "../../scripts/series/episodes/ep1/time-card";
import { SOFTLY } from "../../scripts/series/places/time-card";
import { layBeds } from "../../scripts/series/sound/beds";
import { samples } from "../../scripts/series/sound/dsp";

const { script, parts } = EPISODE_1;
const card = parts.find((it) => it.scene.name === TIME_CARD.name)!;
/** How loud `x` is from one second to another. */
const loudness = (x: Float32Array, from: number, to: number) => {
  const piece = x.subarray(samples(from), samples(to));
  return Math.sqrt(piece.reduce((sum, v) => sum + v * v, 0) / piece.length);
};

describe("the time card", () => {
  it("can be read for 1.4 s, all of it there", () => {
    const whole = EARLIER.to - EARLIER.from - 2 * SOFTLY;
    expect(whole).toBeGreaterThanOrEqual(1.4);
  });
  it("has only the rain: no music, no other sound starts on it", () => {
    const on = (at: number) => at >= card.start && at < card.end;
    expect(
      script.sounds.filter((it) => on(it.at)).map((it) => it.kind),
    ).toEqual(["rain"]);
    expect(
      script.music.filter((it) => it.from < card.end && it.to > card.start),
    ).toEqual([]);
  });
  it("lets the rain come up over it, and go on in the room", () => {
    const { start } = card,
      ear = () => new Float32Array(samples(start + 4));
    const ears = [ear(), ear()] as const;
    const rain = script.sounds.filter((it) => it.kind === "rain");
    layBeds(ears, { ...script, sounds: rain }, []);
    const [first, late, room] = [0, 1.5, 2.2].map((at) =>
      loudness(ears[0], start + at, start + at + 0.5),
    );
    expect(first).toBeLessThan(0.3 * room);
    expect(late).toBeGreaterThan(2 * first);
    expect(late).toBeLessThan(1.1 * room);
  });
  it("leaves the voice half a second of the room before it", () => {
    const first = script.lines.find((it) => it.at >= card.end)!;
    expect(first.id).toBe("day-thirty");
    expect(first.at - card.end).toBeCloseTo(0.5, 2);
  });
});
