import { describe, expect, it } from "vitest";
import { journeyStar } from "../../apps/client/src/lobby-screen";
import { guideStar, guideView } from "../../apps/client/src/getting-started";
import type { Journey } from "../../packages/shared/src/journey";

// The Lobby's top-right corner (owner, 9 Dec): the Journey card folded into
// a star button with the season tier, its bar and "×2" while today's Daily
// Spark doubles XP; in a new player's party, the guide's flag and steps.
const journey = (seasonXp: number, used?: number): Journey =>
  ({
    xp: 30000,
    recent: [],
    ...(used === undefined
      ? {}
      : { spark: { day: "2026-12-09", used, limit: 500 } }),
    season: {
      id: "2026-10",
      xp: seasonXp,
      week: "2026-W43",
      goals: {},
      completed: [],
    },
    unlocked: [],
  }) as Journey;

describe("the Journey's star", () => {
  it("shows the season tier and the tier's XP", () => {
    // 2026-10 has 20 tiers of 400 XP: 4,950 is tier 12, 150 into 13.
    const s = journeyStar(journey(4950));
    expect(s.html).toContain(">12/20<");
    expect(s.html).toContain('<progress max="400" value="150"');
    expect(s.label).toBe("Journey · Tier 12 / 20");
    expect(s.spark).toBe(0);
  });
  it("wears ×2 only while today's Daily Spark still doubles XP", () => {
    const on = journeyStar(journey(4950, 120));
    expect(on.html).toContain('class="lobby-star-spark"');
    expect(on.html).toContain(">×2<");
    expect(on.spark).toBe(380);
    expect(on.label).toBe(
      "Journey · Tier 12 / 20 · Daily Spark · 380 XP left at ×2",
    );
    const spent = journeyStar(journey(4950, 500));
    expect(spent.html).not.toContain("lobby-star-spark");
    expect(spent.label).toBe("Journey · Tier 12 / 20");
  });
  it("tops out full at the last tier", () => {
    const s = journeyStar(journey(20 * 400 + 50));
    expect(s.html).toContain(">20/20<");
    expect(s.html).toContain('<progress max="400" value="400"');
  });
  it("is the star alone before the economy loads", () => {
    const s = journeyStar(undefined);
    expect(s.html).not.toContain("lobby-star-tier");
    expect(s.label).toBe("Journey");
  });
});

describe("the guide's star (a new player in a party)", () => {
  it("shows the steps done and names the next one", () => {
    const s = guideStar(guideView({ done: {}, started: true }));
    expect(s.html).toContain(">0/3<");
    expect(s.html).toContain("guide-dots");
    expect(s.label).toBe("Getting started · 0 of 3 · Play your first match");
  });
});
