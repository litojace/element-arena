import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../../packages/shared/src/index";
import {
  FightMoments,
  MOMENT_MS,
  fightMoment,
} from "../../apps/client/src/perf/fight-moments";

const [bolt] = CHARACTERS.voltkit.skills;
const basic = CHARACTERS.voltkit.basic;

describe("what an event is for you", () => {
  const skill = { abilityId: bolt.id };
  it("your skill going off and landing", () => {
    expect(fightMoment({ ...skill, kind: "cast", owner: "me" }, "me")).toBe(
      "skill",
    );
    expect(fightMoment({ ...skill, kind: "impact", owner: "me" }, "me")).toBe(
      "skill",
    );
    expect(
      fightMoment(
        { ...skill, kind: "hit", source: "me", target: "them" },
        "me",
      ),
    ).toBe("skill");
  });
  it("a hit on you, by a skill or a basic", () => {
    for (const abilityId of [bolt.id, basic.id])
      expect(
        fightMoment(
          { abilityId, kind: "hit", source: "them", target: "me" },
          "me",
        ),
      ).toBe("hit");
  });
  it("neither: your basics, a burn, their skill, a match you watch", () => {
    const at = (event: Parameters<typeof fightMoment>[0], me?: string) =>
      expect(fightMoment(event, me)).toBeUndefined();
    at({ kind: "cast", owner: "me", abilityId: basic.id }, "me");
    at({ kind: "hit", source: "them", target: "me" }, "me");
    at({ ...skill, kind: "cast", owner: "them" }, "me");
    at({ ...skill, kind: "hit", source: "them", target: "other" }, "me");
    at({ ...skill, kind: "cast", owner: "me" }, undefined);
  });
});

describe("frames near a moment", () => {
  it("counts a long frame that began near it, however late it ended", () => {
    const m = new FightMoments();
    m.mark("skill", 1000);
    expect(m.frame(1010, 900, true)).toBe("skill");
    expect(m.frame(1910, 16, false)).toBe("neither");
    expect(m.report()).toEqual({
      skill: { seconds: 0.9, slow: 1 },
      hit: { seconds: 0, slow: 0 },
      neither: { seconds: 0, slow: 0 },
    });
  });
  it("counts the frame a moment fell inside", () => {
    const m = new FightMoments();
    m.mark("hit", 1008);
    expect(m.frame(1000, 60, true)).toBe("hit");
  });
  it("is the hit when it is near both, and over after MOMENT_MS", () => {
    const m = new FightMoments();
    m.mark("hit", 1000);
    m.mark("skill", 1100);
    expect(m.frame(1150, 16, false)).toBe("hit");
    expect(m.frame(1000 + MOMENT_MS + 1, 16, false)).toBe("skill");
    expect(m.frame(1100 + MOMENT_MS + 1, 16, false)).toBe("neither");
  });
});
