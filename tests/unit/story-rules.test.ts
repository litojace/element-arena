// What a story stage's rules show in its battle (story/story-rules.ts): the
// hush mark on the ultimate button, only in the room of a stage played
// without ultimates (chapter 1's T2), never in another room or stage.
import { afterEach, describe, expect, it } from "vitest";
import { setStoryStage } from "../../apps/client/src/app/app-state";
import { storyNoUltimate } from "../../apps/client/src/story/story-rules";

afterEach(() => setStoryStage(undefined));

describe("storyNoUltimate", () => {
  it("is on in T2's room, and its Encore's", () => {
    setStoryStage({ stageId: "c1-t2", encore: false, code: "ROOM1" });
    expect(storyNoUltimate({ code: "ROOM1" })).toBe(true);
    setStoryStage({ stageId: "c1-t2", encore: true, code: "ROOM2" });
    expect(storyNoUltimate({ code: "ROOM2" })).toBe(true);
  });

  it("is off in any other room, stage or none", () => {
    setStoryStage({ stageId: "c1-t2", encore: false, code: "ROOM1" });
    // A room joined after it (a match, a raid): not the stage's.
    expect(storyNoUltimate({ code: "OTHER" })).toBe(false);
    expect(storyNoUltimate(undefined)).toBe(false);
    // T1 keeps its ultimate (a star asks you to land it).
    setStoryStage({ stageId: "c1-t1", encore: false, code: "ROOM3" });
    expect(storyNoUltimate({ code: "ROOM3" })).toBe(false);
    // A stage id this build doesn't know.
    setStoryStage({ stageId: "c9-t9", encore: false, code: "ROOM4" });
    expect(storyNoUltimate({ code: "ROOM4" })).toBe(false);
    setStoryStage(undefined);
    expect(storyNoUltimate({ code: "ROOM1" })).toBe(false);
  });
});
