import { describe, expect, it } from "vitest";
import { RULES, type Fighter } from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import {
  BALANCE_PROFILES,
  BotBrain,
  EXPERT_PROFILE,
  HUMAN_PERCEIVE,
} from "../../apps/server/src/bot";

type Inner = {
  notice: (arena: Arena, me: Fighter, owner: string) => number;
  seesMark: (arena: Arena, z: unknown) => boolean;
};

/** A duel under way: bot B (human level) and rival P `gap` px apart. */
function scene(gap: number) {
  const arena = new Arena("human1");
  arena.add("P", "P", "pyranda");
  arena.add("B", "B", "coilemur");
  const brain = new BotBrain("B", "human", 3);
  arena.bots.set("B", brain);
  arena.start();
  arena.phase = "playing";
  arena.time += 20;
  const [p, b] = arena.players;
  Object.assign(p, { x: 800 - gap / 2, y: 780 });
  Object.assign(b, {
    x: 800 + gap / 2,
    y: 780,
    basicAt: 0,
    recoveryUntil: 0,
    charge: undefined,
    channel: undefined,
  });
  return { arena, brain: brain as unknown as Inner, p, b };
}

describe("the human-like measuring bot (balance only)", () => {
  it("is its own level; Expert and the player levels are unchanged", () => {
    expect(BALANCE_PROFILES.human.perceive).toEqual(HUMAN_PERCEIVE);
    expect(EXPERT_PROFILE.perceive).toBeUndefined();
    for (const l of ["easy", "normal", "hard", "expert"] as const)
      expect(BALANCE_PROFILES[l].perceive, l).toBeUndefined();
    // Expert's hands, without its look-ahead.
    expect(BALANCE_PROFILES.human.reaction).toBe(EXPERT_PROFILE.reaction);
    expect(BALANCE_PROFILES.human.dodge).toBe(EXPERT_PROFILE.dodge);
    expect(BALANCE_PROFILES.human.expert?.lookAhead).toBe(false);
    // It plays rites as Hard, like the expert.
    expect(new BotBrain("x", "human").difficulty).toBe("hard");
  });

  it("notices fewer shots from far off, and fewer still while busy", () => {
    const near = scene(150),
      far = scene(900);
    const n = near.brain.notice(near.arena, near.b, "P");
    const f = far.brain.notice(far.arena, far.b, "P");
    expect(n).toBeCloseTo(HUMAN_PERCEIVE.near, 1);
    expect(f).toBeCloseTo(HUMAN_PERCEIVE.far, 5);
    expect(f).toBeLessThan(n);
    // Mid-attack.
    far.b.basicAt = far.arena.time + 0.3;
    expect(far.brain.notice(far.arena, far.b, "P")).toBeCloseTo(
      HUMAN_PERCEIVE.far * HUMAN_PERCEIVE.busy,
      5,
    );
  });

  it("takes in a mark on the ground only a moment after it appears", () => {
    const { arena, brain } = scene(150);
    const mark = { id: 77, owner: "P", born: arena.time };
    expect(brain.seesMark(arena, mark)).toBe(false);
    arena.time += HUMAN_PERCEIVE.react + 1 / RULES.tick;
    // Up close it notices it (near = 1).
    expect(brain.seesMark(arena, mark)).toBe(HUMAN_PERCEIVE.near >= 1);
  });
});
