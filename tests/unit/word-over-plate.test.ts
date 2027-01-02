import { describe, expect, it } from "vitest";
import { PLATE_GAP } from "../../apps/client/src/battle/ult-callout";
import {
  wordIsAbout,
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
});

// A combo's own words ("COMBO CRISPY!") went on standing under the plate
// until 2 Jan 2027: only the wall slam's asked for the place above it.
describe("whose plate a word stands over", () => {
  const at = { x: 100, y: 100 };
  const fighters = [
    { id: "me", x: 100, y: 100 },
    { id: "far", x: 150, y: 100 },
    { id: "foe", x: 104, y: 100 },
  ];
  it("is the fighter a hit names, wherever the others stand", () => {
    const hit = { ...at, target: "far", source: "me" };
    expect(wordIsAbout(hit, fighters)).toBe("far");
  });
  it("is the caster of an EX skill, with a foe right beside them", () => {
    const ex = { ...at, owner: "me", abilityId: "ex-cast" };
    expect(wordIsAbout(ex, fighters)).toBe("me");
  });
  it("is whoever a burst landed on: the nearest, not the one who struck", () => {
    expect(wordIsAbout({ ...at, owner: "me" }, fighters)).toBe("foe");
  });
  it("is the one who struck when nobody stands there", () => {
    const off = { id: "off", x: 300, y: 100 };
    expect(wordIsAbout({ ...at, owner: "me" }, [fighters[0], off])).toBe("me");
  });
});
