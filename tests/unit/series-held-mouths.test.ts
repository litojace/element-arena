/** A mouth held open and seen from the side takes the jaw with it
 *  (scripts/series/engine/held-mouths.ts). */
import { describe, expect, it } from "vitest";
import { heldForm } from "../../scripts/series/engine/held-mouths";

const OPEN = ["small", "open", "agape"] as const,
  LINES = ["shut", "flat", "strained", "eek"] as const;

const from = (mouth: (typeof OPEN | typeof LINES)[number], facing: string) =>
  heldForm(mouth, { facing, mood: "normal" });

describe("mouths held open", () => {
  it("drop the jaw from both sides, the wider the farther", () => {
    for (const side of ["left", "right"]) {
      const far = OPEN.map((mouth) => from(mouth, side)!.open);
      expect(far[0]).toBeGreaterThan(3);
      expect(far[1]).toBeGreaterThan(far[0]);
      expect(far[2]).toBeGreaterThan(far[1]);
    }
  });
  it("leave the jaw alone from the front, and when they are a line", () => {
    for (const mouth of OPEN) expect(from(mouth, "down")).toBeUndefined();
    for (const mouth of LINES) expect(from(mouth, "left")).toBeUndefined();
  });
});
