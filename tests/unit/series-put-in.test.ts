/** A rest put in late moves the later scenes, not how their cast breathes. */
import { expect, test } from "vitest";
import { joined } from "../../scripts/series/engine/episode";
import type { SceneScript } from "../../scripts/series/engine/scene";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";

const scene = (name: string): SceneScript => ({
  ...{ name, seconds: 2, cast: [], cuts: [], camera: [] },
  ...{ lines: [], screams: [], soundWords: [], sounds: [], music: [] },
});
test("whoever comes after a rest breathes as if it were not there", () => {
  const { parts } = joined(
    "two",
    [
      { scene: scene("a"), from: 0, to: 2, putIn: 0.5 },
      { scene: scene("b"), from: 0, to: 2 },
    ],
    {},
  );
  expect(parts.map(({ start }) => start)).toEqual([0, 2]);
  expect(parts.map(({ breathLate }) => breathLate)).toEqual([0, 0.5]);
});
test("episode 1 has one: the rest after the clap at the door", () => {
  expect([...new Set(EPISODE_1.parts.map((p) => p.breathLate))]).toEqual([
    0, 0.8,
  ]);
  expect(EPISODE_1.parts.find((p) => p.breathLate)!.start).toBe(32.7);
});
