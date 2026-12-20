// What a story stage's rules show in its battle (story/story-rules.ts): the
// hush mark on the ultimate button, only in a room whose snapshot names a
// stage played without ultimates (chapter 1's T2); a page reloaded in the
// room keeps it, since every snapshot says so.
import { describe, expect, it } from "vitest";
import { storyNoUltimate } from "../../apps/client/src/story/story-rules";
import { storyStage } from "../../packages/shared/src/story/catalog";
import {
  storyRoomPlan,
  storySnapshot,
} from "../../packages/shared/src/story/room-plan";

const snapshotOf = (id: string, encore = false) => ({
  story: storySnapshot(storyRoomPlan(storyStage(id)!.stage, encore)),
});

describe("storyNoUltimate", () => {
  it("is on in T2's room, and its Encore's", () => {
    expect(snapshotOf("c1-t2").story).toEqual({
      stageId: "c1-t2",
      encore: false,
      noUltimate: true,
    });
    expect(storyNoUltimate(snapshotOf("c1-t2"))).toBe(true);
    expect(storyNoUltimate(snapshotOf("c1-t2", true))).toBe(true);
  });

  it("is off in any other stage's room, and outside the story", () => {
    // T1 keeps its ultimate (a star asks you to land it).
    expect(snapshotOf("c1-t1").story).toEqual({
      stageId: "c1-t1",
      encore: false,
    });
    expect(storyNoUltimate(snapshotOf("c1-t1"))).toBe(false);
    expect(storyNoUltimate({})).toBe(false);
    expect(storyNoUltimate(undefined)).toBe(false);
  });
});
