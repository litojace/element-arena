// A Keeper's phase with bots of its own on the court (chapter 4's Echoes):
// it may say who they go for and what a hit is worth, only while it holds
// (RaidStoryPhase.targetWeight, hitWorth; story-keeper.ts asks it).
import { describe, expect, it } from "vitest";
import type { RaidArena } from "../../apps/server/src/raid";
import { phaseInGoes } from "../../apps/server/src/story/keepers/phase-goes";
import { STORY_ALLY } from "../../packages/shared/src/story/allies";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { openStage } from "../helpers/story-room";

/** Chapter 1's Keeper room, its phase one that has its say. */
function keeperRoom(says: boolean) {
  const room = openStage({
    kind: "keeper",
    place: { raid: "grumblecrag" },
    foes: [],
    allies: ["wombolder", "terradon"],
  });
  room.stand();
  const arena = room.arena as unknown as RaidArena;
  const [ally, other] = room.run.allyIds.map((id) =>
    arena.players.find((p) => p.id === id)!,
  );
  arena.storyPhase = phaseInGoes(
    { playerId: "me" },
    {
      at: 0.05,
      of: 9,
      again: [STORY_LINES.roomForOne],
      go: () => ({ step: () => {} }),
      ...(says && {
        targetWeight: (p) => (p === ally ? 0.7 : undefined),
        hitWorth: (target, amount) => (target === ally ? 4 : amount),
      }),
    },
  );
  /** What a hit of 40 from the boss takes from someone at full health. */
  const taken = (p: typeof ally) => {
    const before = (p.hp = 100);
    arena.damage(p, 40, arena.raid.bossId);
    return before - p.hp;
  };
  const hold = () => {
    arena.raid.story = { holding: true, tries: 0 };
  };
  return { arena, ally, other, taken, hold };
}

describe("a phase's say over bots and hits", () => {
  it("counts while it holds, and only for whom it names", () => {
    const { arena, ally, other, taken, hold } = keeperRoom(true);
    const usual = taken(other);
    // Before the phase: the room's own rule.
    expect(arena.botTargetWeight(ally)).toBe(STORY_ALLY.targetWeight);
    expect(taken(ally)).toBe(usual);
    hold();
    expect(arena.botTargetWeight(ally)).toBe(0.7);
    expect(arena.botTargetWeight(other)).toBe(STORY_ALLY.targetWeight);
    expect(taken(ally)).toBeCloseTo((usual * 4) / 40);
    expect(taken(other)).toBe(usual);
  });

  it("changes nothing for a phase that says nothing", () => {
    const { arena, ally, taken, hold } = keeperRoom(false);
    const usual = taken(ally);
    hold();
    expect(arena.botTargetWeight(ally)).toBe(STORY_ALLY.targetWeight);
    expect(taken(ally)).toBe(usual);
  });
});
