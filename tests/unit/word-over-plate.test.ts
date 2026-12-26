import { describe, expect, it } from "vitest";
import { PLATE_GAP } from "../../apps/client/src/battle/ult-callout";
import {
  struckAt,
  wordOverPlate,
} from "../../apps/client/src/battle/word-over-plate";

// "WALL SLAM!" stood 75 world px over the blow, where the struck fighter's
// health bar is drawn over it (seen in Riptide's film, 26 Dec 2026).
const WORD = { width: 180, height: 34 };
const court = (plate: { bottom: number; w: number }) => ({
  aimView: { x: 500, y: 300, zoomX: 1.2, zoomY: 1.2, fighterX: 1, fighterY: 1 },
  scale: { width: 844, height: 390, zoom: 1 },
  plates: new Map([["foe", { x: 422, h: 40, above: 82, ...plate }]]),
});
/** A world y on the page, as the court above draws it. */
const pageY = (y: number) => (y - 300) * 1.2 + 195;

describe("a word over a fighter's plate", () => {
  it("ends above the plate, centered on it", () => {
    const at = wordOverPlate(court({ bottom: 220, w: 90 }), "foe", WORD, [])!;
    expect(at.x).toBeCloseTo(500);
    expect(pageY(at.y) + (WORD.height * 1.2) / 2).toBeCloseTo(
      220 - 40 - PLATE_GAP,
    );
  });
  it("stays on the screen, over a plate at its very top", () => {
    const at = wordOverPlate(court({ bottom: 44, w: 90 }), "foe", WORD, [])!;
    expect(pageY(at.y) - (WORD.height * 1.2) / 2).toBeGreaterThanOrEqual(0);
  });
  it("says nothing of a plate that is hidden or not there", () => {
    const hidden = court({ bottom: 220, w: 0 });
    expect(wordOverPlate(hidden, "foe", WORD, [])).toBeUndefined();
    expect(wordOverPlate(hidden, "nobody", WORD, [])).toBeUndefined();
  });
  it("is over the fighter struck: the nearest, never the one who struck", () => {
    const at = { x: 100, y: 100 };
    const fighters = [
      { id: "me", x: 100, y: 100 },
      { id: "far", x: 150, y: 100 },
      { id: "foe", x: 104, y: 100 },
    ];
    expect(struckAt(fighters, at, "me")).toBe("foe");
    expect(struckAt([fighters[0]], at, "me")).toBeUndefined();
    expect(struckAt([{ id: "off", x: 300, y: 100 }], at, "me")).toBeUndefined();
  });
});
