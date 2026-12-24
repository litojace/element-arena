import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AURA_TURN_MS, auraTurn } from "../../apps/client/src/skins/aura-turn";

// The owner (1 Dec 2026): the single auras turned far slower (a turn every
// 19 to 75 s) than the Legendary set's marks (9 s); every aura now turns at
// the set's speed, from one constant.
const src = (f: string) =>
  readFileSync(
    new URL(`../../apps/client/src/skins/${f}`, import.meta.url),
    "utf8",
  );

describe("auraTurn", () => {
  it("goes round once in AURA_TURN_MS, the Legendary marks' 9 s", () => {
    expect(AURA_TURN_MS).toBe(9000);
    expect(auraTurn(AURA_TURN_MS)).toBeCloseTo(Math.PI * 2, 10);
    expect(auraTurn(0)).toBe(0);
  });

  it("drives every aura's orbiting items and the Legendary marks, with no speed of their own", () => {
    expect(src("auras/aura-kit.ts")).toMatch(
      /const turnAt = \(s: AuraStage\) => auraTurn\(s\.t\);/,
    );
    expect(src("epic-signature-fx.ts")).toMatch(/const rot = auraTurn\(t\);/);
  });
});
