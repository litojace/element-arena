// What holds each boss up in its end pictures (scripts/boss-redesign/end-floor.ts).
import { describe, expect, it } from "vitest";
import { BOSSES_2_0 } from "../../apps/client/src/boss-redesign/in-use";
import { footingOf } from "../../scripts/boss-redesign/end-floor";
import { GUIDES } from "../../scripts/boss-redesign/guide-inputs";

describe("what a boss stands on when a raid ends", () => {
  it("puts the umbrellas on their crooks, not in the air as the pairs before them", () => {
    expect(footingOf("storm-twins", BOSSES_2_0["storm-twins"].name)).toBe(
      "point",
    );
    expect(footingOf("storm-twins", "plug")).toBe("air");
    expect(footingOf("storm-twins", "a")).toBe("air");
  });
  it("stands every other boss on its feet", () => {
    for (const { boss, design } of GUIDES)
      if (boss !== "storm-twins")
        expect(footingOf(boss, design), boss).toBe("feet");
  });
});
