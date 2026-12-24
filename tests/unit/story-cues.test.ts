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
/** Just enough of a room: its chapter, who is in it and the line it shows. */
const room = (phase = 2, players: Fighter[] = []) => {
  const raid = { phase, message: "" };
  return {
    raid,
    ctx: { arena: { raid, players } } as unknown as RaidStoryContext,
  };
};
/** A Shared Meteor that has just formed on somebody. */
const meteorOn = (p: Fighter) => ({ targetId: p.id }) as never;

describe("Cragmuff's story cues", () => {
  const you = fighter("you", "pyranda");
  const terradon = fighter("ally-1", "terradon");
  const wombolder = fighter("ally-2", "wombolder");
  const allies = [terradon.id, wombolder.id];

  it("marks Terradon with the stage's first Shared Meteor, and only it", () => {
    const cues = cragmuffCues(you.id, allies);
    const alive = [you, wombolder, terradon];
    const { ctx } = room(2, alive);
    expect(cues.target!(ctx, "share", alive)).toBe(terradon);
    // Only the meteor; asking (a planned attack) changes nothing.
    expect(cues.target!(ctx, "charge", alive)).toBeUndefined();
    expect(cues.target!(ctx, "share", alive)).toBe(terradon);
    cues.shared!(ctx, meteorOn(terradon));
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
    const { raid, ctx } = room(2, [you, wombolder, terradon]);
    cues.shared!(ctx, meteorOn(terradon));
    expect(raid.message).toBe(STORY_LINES.meteorShare);
    raid.message = "";
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe("");
    raid.phase = 3;
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe(STORY_LINES.meteorSquish);
    raid.message = "";
    cues.shared!(ctx, meteorOn(wombolder));
    expect(raid.message).toBe("");
  });

  // The issue #1673 (24 Dec): Terradon, down, "said" its line of a meteor
  // that had marked somebody else.
  it("keeps Terradon's line for the first meteor that marks Terradon", () => {
    const cues = cragmuffCues(you.id, allies);
    const down = fighter(terradon.id, "terradon", 0);
    const fallen = [you, wombolder, down];
    const { raid, ctx } = room(2, fallen);
    // Terradon is down: the raid picks, and the meteor passes without it.
    expect(cues.target!(ctx, "share", fallen)).toBeUndefined();
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe("");
    // Down, it says nothing even of a meteor on itself.
    cues.shared!(ctx, meteorOn(down));
    expect(raid.message).toBe("");
    // Up again: the next meteor is Terradon's, with the line, once.
    down.hp = 60;
    expect(cues.target!(ctx, "share", fallen)).toBe(down);
    cues.shared!(ctx, meteorOn(down));
    expect(raid.message).toBe(STORY_LINES.meteorShare);
    expect(cues.target!(ctx, "share", fallen)).toBeUndefined();
    raid.message = "";
    cues.shared!(ctx, meteorOn(down));
    expect(raid.message).toBe("");
    // And the next chapter's first one still has the next line.
    raid.phase = 3;
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe(STORY_LINES.meteorSquish);
  });

  it("skips a chapter's line when its speaker is down, for good", () => {
    const cues = cragmuffCues(you.id, allies);
    const down = fighter(wombolder.id, "wombolder", 0);
    const { raid, ctx } = room(2, [you, down, terradon]);
    cues.shared!(ctx, meteorOn(terradon));
    expect(raid.message).toBe(STORY_LINES.meteorShare);
    raid.message = "";
    // Chapter 3's first meteor, Wombolder down: nothing, then or after.
    raid.phase = 3;
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe("");
    down.hp = 60;
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe("");
  });

  it("still says the later line when Terradon's was never said", () => {
    const cues = cragmuffCues(you.id, allies);
    const down = fighter(terradon.id, "terradon", 0);
    const { raid, ctx } = room(2, [you, wombolder, down]);
    cues.shared!(ctx, meteorOn(you));
    raid.phase = 3;
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe(STORY_LINES.meteorSquish);
  });

  it("says one line a meteor: Terradon's late one first, then the chapter's", () => {
    const cues = cragmuffCues(you.id, allies);
    const late = fighter(terradon.id, "terradon", 0);
    const all = [you, wombolder, late];
    const { raid, ctx } = room(2, all);
    cues.shared!(ctx, meteorOn(you));
    raid.phase = 3;
    late.hp = 60;
    expect(cues.target!(ctx, "share", all)).toBe(late);
    cues.shared!(ctx, meteorOn(late));
    expect(raid.message).toBe(STORY_LINES.meteorShare);
    cues.shared!(ctx, meteorOn(you));
    expect(raid.message).toBe(STORY_LINES.meteorSquish);
  });

  it("says nothing of a meteor on somebody else while Terradon is up", () => {
    const cues = cragmuffCues(you.id, allies);
    const { raid, ctx } = room(2, [you, wombolder, terradon]);
    cues.shared!(ctx, meteorOn(wombolder));
    expect(raid.message).toBe("");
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
