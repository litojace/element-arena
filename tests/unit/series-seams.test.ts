import { describe, expect, it } from "vitest";
import type { Stand } from "../../scripts/series/engine/measure-stands";
import { FPS } from "../../scripts/series/engine/scene";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";
import { THE_EYE } from "../../scripts/series/episodes/ep1/the-eye";
import { changesOf, jumpsOver, lensJumpAt } from "../../scripts/series/seams";

/** A head that turns so many degrees a frame, `more` at once from `from` on. */
const nods = (frames: readonly number[], more = 0): Stand[][] =>
  frames.map((frame) => [
    {
      ...{ who: "voltkit", facing: "down", spot: "head", x: 10, y: 20 },
      turn: frame * 0.2 + more,
    },
  ]);
const before = nods([0, 1, 2, 3]);

describe("a change of shots under one lens", () => {
  it("lets whoever goes on as they were", () => {
    expect(jumpsOver(before, nods([4, 5, 6, 7]), 2)).toEqual([]);
  });
  it("sees a head that is upright at once", () => {
    const [jump, ...others] = jumpsOver(before, nods([4, 5, 6, 7], 10), 2);
    expect(jump.name).toBe("voltkit's head");
    expect(jump.what).toContain("10.2 degrees");
    expect(others).toEqual([]);
  });
  it("sees who is gone after it, and who faces another way", () => {
    expect(jumpsOver(before, [[], [], [], []], 2)[0].what).toContain("is gone");
    const turned = nods([4, 5, 6, 7]).map(([it]) => [
      { ...it, facing: "left" },
    ]);
    expect(jumpsOver(before, turned, 2)[0].what).toContain("then left");
  });
});

describe("episode 1", () => {
  it("goes on into its last scene without a cut", () => {
    const { start } = EPISODE_1.parts.find(
        ({ scene }) => scene.name === THE_EYE.name,
      )!,
      seam = Math.round(start * FPS);
    expect(EPISODE_1.script.cuts).not.toContain(start);
    expect(changesOf(EPISODE_1).seams).toContain(seam);
    // (It ticked by 1.5 px: the camera's drift began again.)
    expect(lensJumpAt(EPISODE_1, seam)).toEqual([]);
  });
});
