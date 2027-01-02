import { describe, expect, it } from "vitest";
import {
  badgedName,
  rankBadge,
  tierBadge,
} from "../../apps/client/src/art/rank-badge";
import { RANK_SIGNS } from "../../apps/client/src/art/rank-signs";
import { RANKS, RANK_TIERS } from "../../packages/shared/src/accounts";

/** The PvP rank badges: one sign a tier, the step only on a full one. */
describe("a PvP rank's badge", () => {
  it("stands before a name, held to its first letter", () => {
    const badge = rankBadge("Flare III");
    expect(badgedName("Flare III", "Kai")).toBe(
      `<span class="rank-held">${badge}K</span>ai`,
    );
    expect(badgedName(undefined, "<Kai>")).toBe("&lt;Kai&gt;");
    expect(badgedName("Flare III", "<i>")).toContain(`${badge}&lt;</span>`);
  });
  it("has a sign of its own for every tier", () => {
    expect(RANK_SIGNS).toHaveLength(RANK_TIERS.length);
    const drawn = RANK_TIERS.map((_, tier) => tierBadge(tier));
    expect(new Set(drawn).size).toBe(RANK_TIERS.length);
  });
  it("is the same picture for a tier's three steps beside a name", () => {
    expect(rankBadge("Flare III")).toBe(rankBadge("Flare I"));
    expect(rankBadge("Flare III")).toBe(tierBadge(2, "name"));
  });
  it("counts the step in bars on a full badge", () => {
    const bars = (rank: string) =>
      rankBadge(rank, "full").match(/h2\.4v6/g)?.length ?? 0;
    for (const r of RANKS) expect(bars(r.name)).toBe(3 - r.step);
    expect(rankBadge("Flare II", "sign")).not.toMatch(/h2\.4v6/);
  });
  it("shows nothing without a rank", () => {
    for (const none of [undefined, "", "Unranked", "Grandmaster"])
      expect(rankBadge(none, "full")).toBe("");
  });
  it("draws the dark edge at one width on screen at every size", () => {
    for (const size of ["name", "sign"] as const)
      for (const [tier, sign] of RANK_SIGNS.entries())
        expect(
          tierBadge(tier, size).match(/vector-effect="non-scaling-stroke"/g),
        ).toHaveLength(sign.outline(size === "name").length);
  });
});
