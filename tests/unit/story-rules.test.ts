// What a story stage's rules show in its battle (story/story-rules.ts): the
// hush mark on the ultimate button, only in a room whose snapshot names a
// stage played without ultimates (chapter 1's T2); a page reloaded in the
// room keeps it, since every snapshot says so.
import { describe, expect, it } from "vitest";
import {
  noUltimateLine,
  stageRuleLines,
  storyNoUltimate,
} from "../../apps/client/src/story/story-rules";
import { MUTATOR_RULES } from "../../packages/shared/src/index";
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

describe("noUltimateLine", () => {
  it("is the chapter's own line, or the plain rule where it has none", () => {
    expect(noUltimateLine(snapshotOf("c1-t2"))).toBe(
      "No ultimates here. Shh, don't wake the mountain.",
    );
    // A chapter this build has no line for: never chapter 1's joke.
    expect(noUltimateLine({ story: { stageId: "c9-t1", encore: false } })).toBe(
      "No ultimates here.",
    );
  });
});

describe("stageRuleLines", () => {
  const lines = (id: string) => stageRuleLines(storyStage(id)!.stage);
  it("says what a stage's rules change, in its chapter's words if it has some", () => {
    expect(lines("c1-t1")).toEqual([]);
    expect(lines("c1-t2")).toEqual([
      "No ultimates here. Shh, don't wake the mountain.",
    ]);
    expect(lines("c1-t5")).toEqual([
      "Stars are falling. Dodge the marked circles!",
    ]);
  });
  it("says each of several rules, and none for a match's length", () => {
    expect(
      stageRuleLines({
        id: "c9-t1",
        rules: [
          { kind: "mutator", id: "random" },
          { kind: "mutator", id: "quick" },
          { kind: "escort", body: "mortar" },
          { kind: "arcade", event: "ultimate-overload" },
        ],
      }),
    ).toEqual([
      "Surprise! A random fighter every round.",
      "Ultimates charge four times faster.",
    ]);
  });
  it("has the numbers the rooms play by", () => {
    // Change a line in all six languages when one of these moves.
    expect(MUTATOR_RULES).toMatchObject({
      turboCooldown: 0.5,
      glassDamage: 1.5,
      orbsRate: 2,
    });
  });
});
