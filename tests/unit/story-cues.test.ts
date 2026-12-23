import { describe, expect, it } from "vitest";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import {
  cragmuffCues,
  nudgeLine,
} from "../../apps/server/src/story/keepers/cragmuff";
import type { RaidStoryContext } from "../../apps/server/src/raid-story";
import type { Fighter } from "../../packages/shared/src/index";

// Chapter 1's Keeper stage, before its phase (03-chapter-1.md, "T8"): the
// story review "The Eighth Note", point 3 (issue #320).

const fighter = (id: string, character: string, hp = 100) =>
  ({ id, character, hp }) as unknown as Fighter;
/** Just enough of a room: its raiders, its chapter and the line it shows. */
const room = (phase = 2, raiders: Fighter[] = []) => {
  const raid = { phase, message: "" };
  return {
    raid,
    ctx: {
      arena: { raid, heroes: () => raiders },
    } as unknown as RaidStoryContext,
  };
};

describe("Cragmuff's story cues", () => {
  const you = fighter("you", "pyranda");
  const terradon = fighter("ally-1", "terradon");
  const wombolder = fighter("ally-2", "wombolder");
  const allies = [terradon.id, wombolder.id];

  it("marks Terradon with the stage's first Shared Meteor, and only it", () => {
    const cues = cragmuffCues(you.id, allies);
    const { ctx } = room();
    const alive = [you, wombolder, terradon];
    expect(cues.target!(ctx, "share", alive)).toBe(terradon);
    // Only the meteor; asking (a planned attack) changes nothing.
    expect(cues.target!(ctx, "charge", alive)).toBeUndefined();
    expect(cues.target!(ctx, "share", alive)).toBe(terradon);
    cues.shared!(ctx, {} as never);
    expect(cues.target!(ctx, "share", alive)).toBeUndefined();
  });

  it("leaves the pick to the raid when Terradon is down or not an ally", () => {
    const { ctx } = room();
    const down = fighter("ally-1", "terradon", 0);
    expect(
      cragmuffCues(you.id, allies).target!(ctx, "share", [you, down]),
    ).toBeUndefined();
    expect(
      cragmuffCues(you.id, [wombolder.id]).target!(ctx, "share", [
        you,
        wombolder,
        terradon,
      ]),
    ).toBeUndefined();
  });

  it("says one line on each chapter's first meteor, in order, never twice", () => {
    const cues = cragmuffCues(you.id, allies);
    const { raid, ctx } = room(2, [you, terradon, wombolder]);
    cues.shared!(ctx, {} as never);
    expect(raid.message).toBe(STORY_LINES.meteorShare);
    raid.message = "";
    cues.shared!(ctx, {} as never);
    expect(raid.message).toBe("");
    raid.phase = 3;
    cues.shared!(ctx, {} as never);
    expect(raid.message).toBe(STORY_LINES.meteorSquish);
    raid.message = "";
    cues.shared!(ctx, {} as never);
    expect(raid.message).toBe("");
  });

  it("says nothing for an ally who is down, and keeps the next one's line", () => {
    const down = fighter(terradon.id, "terradon", 0);
    const cues = cragmuffCues(you.id, allies);
    const { raid, ctx } = room(2, [you, down, wombolder]);
    cues.shared!(ctx, {} as never);
    expect(raid.message).toBe("");
    raid.phase = 3;
    cues.shared!(ctx, {} as never);
    expect(raid.message).toBe(STORY_LINES.meteorSquish);
  });
});

describe("the allies' nudge when the last circle lands without you", () => {
  it("is Terradon's the first time, then Wombolder's", () => {
    expect(nudgeLine(1)).toBe(STORY_LINES.roomForOne);
    expect(nudgeLine(2)).toBe(STORY_LINES.comingOrWhat);
    expect(nudgeLine(7)).toBe(STORY_LINES.comingOrWhat);
  });
  it("is in an ally's voice, never a narrator's", () => {
    for (const tries of [1, 2, 3])
      expect(nudgeLine(tries)).toMatch(/^(Terradon|Wombolder): /);
  });
});
