// The small line over a stage's cards: its chapter's number, and the finale
// by its name (stage-label.ts).
import { expect, it } from "vitest";
import { stageKicker } from "../../apps/client/src/story/stage-label";

it("names a chapter by its number, and the finale by its name", () => {
  expect(stageKicker("c1-t1", false)).toBe("Story · Chapter 1 · Stage 1");
  expect(stageKicker("finale-t4", false)).toBe("Story · Finale · Stage 4");
});
