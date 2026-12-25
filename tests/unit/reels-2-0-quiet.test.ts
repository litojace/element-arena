import { describe, expect, it } from "vitest";
import { quiet } from "../../scripts/instagram/reels-2-0/quiet";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

const SNAP = {
  time: 1,
  events: [
    { kind: "cast", owner: "me", abilityId: "full-moon" },
    { kind: "hit", source: "me", abilityId: "full-moon" },
    { kind: "hit", source: "me", abilityId: "mallet-bop" },
    { kind: "cast", owner: "p2", abilityId: "boulder-swipe" },
    { kind: "dash" },
    { kind: "hit", source: "raid-boss", abilityId: "tremor" },
    { kind: "raid-impact" },
  ],
  zones: [
    { owner: "me", abilityId: "full-moon" },
    { owner: "p2", abilityId: "aftershock" },
  ],
  projectiles: [{ owner: "p2", abilityId: "sunseed" }],
};

describe("a fight as a Reel hears it", () => {
  const [heard] = quiet([SNAP], SCENES["roster-duel"]);

  it("keeps the scene's own move and its boss, and drops the rest", () => {
    expect(heard.events).toEqual([0, 1, 5, 6].map((i) => SNAP.events[i]));
    expect(heard.zones).toEqual([SNAP.zones[0]]);
    expect(heard.projectiles).toEqual([]);
  });

  it("leaves the filmed snapshot, and its clock, as they were", () => {
    expect(heard.time).toBe(1);
    expect(SNAP.events).toHaveLength(7);
  });
});
